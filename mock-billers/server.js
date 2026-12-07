import http from 'node:http';

// How long a "slow" answer takes. 12 seconds, like hard case 2.
const SLOW_MS = Number(process.env.ELECTROCO_SLOW_MS || 12000);
const electroPaid = new Set();
http.createServer((req, res) => {
  // 1) Question: how much is the bill?
  if (req.method === 'GET' && req.url.startsWith('/v1/bills/')) {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ amountDue: 350 }));
    return;
  }
  if (req.method === 'GET' && req.url.startsWith('/v1/payments/')) {
    const reference = req.url.slice('/v1/payments/'.length);
    const found = electroPaid.has(reference);
    res.writeHead(found ? 200 : 404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ status: found ? 'PAID' : 'NOT_FOUND' }));
    return;
  }
  // 2) Payment: someone sends money for a meter
  if (req.method === 'POST' && req.url === '/v1/payments') {
    let text = '';
    req.on('data', (piece) => (text += piece));
    req.on('end', () => {
      const payment = JSON.parse(text);

      // Meters ending in 9999 do not exist
      if (payment.meterNumber.endsWith('9999')) {
        res.writeHead(404, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'METER_NOT_FOUND' }));
        return;
      }

            electroPaid.add(payment.reference);
      const answer = () => {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ status: 'PAID', confirmationCode: 'EC-' + payment.reference }));
      };

      // Meters ending in 0000 are SLOW (hard case 2)
      if (payment.meterNumber.endsWith('0000')) {
        console.log(`Slow meter ${payment.meterNumber}: answering in ${SLOW_MS} ms`);
        setTimeout(answer, SLOW_MS);
      } else {
        answer();
      }
    });
    return;
  }

  res.writeHead(404);
  res.end();
}).listen(4001, () => console.log('Fake ElectroCo is running on port 4001'));


// ================= AquaCo (water, XML, slow) =================
const AQUA_DELAY_MS = Number(process.env.AQUACO_DELAY_MS || 2000);
const WATER_BILL = 120.5;
const aquaPaid = new Set();
// Read the value between <Name> and </Name> in the XML text
const readTag = (xml, name) => (xml.match(new RegExp(`<${name}>([^<]*)</${name}>`)) || [])[1];

// Wrap the answer in the XML "envelope" AquaCo always uses
const envelope = (inside) => `<?xml version="1.0"?><Envelope><Body>${inside}</Body></Envelope>`;

http.createServer((req, res) => {
  if (req.method !== 'POST' || req.url !== '/soap') {
    res.writeHead(404);
    res.end();
    return;
  }
  let xml = '';
  req.on('data', (piece) => (xml += piece));
  req.on('end', () => {
    setTimeout(() => {                                   // AquaCo is slow
      const account = readTag(xml, 'AccountNo') || '';
      let answer;

      if (xml.includes('<BillInquiry>')) {               // "how much?"
        answer = account.startsWith('SUSP')
          ? '<BillInquiryResponse><ResultCode>E103</ResultCode></BillInquiryResponse>'
          : `<BillInquiryResponse><ResultCode>0</ResultCode><DueAmount>${WATER_BILL.toFixed(2)}</DueAmount></BillInquiryResponse>`;
      } else if (xml.includes('<PayBill>')) {            // "here is the money"
        const paid = Number(readTag(xml, 'PaidAmount'));
        let code = '0';
        if (account.startsWith('SUSP')) code = 'E103';   // suspended
        else if (paid > WATER_BILL) code = 'E102';       // more than the bill
         if (code === '0') aquaPaid.add(readTag(xml, 'TransactionRef'));
        answer = `<PayBillResponse><ResultCode>${code}</ResultCode></PayBillResponse>`;
           } else if (xml.includes('<QueryPayment>')) {
        const found = aquaPaid.has(readTag(xml, 'TransactionRef'));
        answer = `<QueryPaymentResponse><Status>${found ? 'PAID' : 'NOT_FOUND'}</Status></QueryPaymentResponse>`;
      } else {
        answer = '<Fault><ResultCode>E999</ResultCode></Fault>';
      }

      res.writeHead(200, { 'content-type': 'text/xml' });
      res.end(envelope(answer));
    }, AQUA_DELAY_MS);
  });
}).listen(4002, () => console.log('Fake AquaCo is running on port 4002'));



// ================= TopUpNet (mobile, async callbacks) =================
const CALLBACK_DELAY_MS = Number(process.env.TOPUPNET_CALLBACK_DELAY_MS || 5000);
const CALLBACK_SECRET = process.env.BILLER_CALLBACK_SECRET || 'biller-callback-dev-secret';
const inbox = []; // a place to SEE callbacks while testing by hand
const topups = new Map();
async function callBack(url, message) {
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-biller-secret': CALLBACK_SECRET },
      body: JSON.stringify(message),
    });
    console.log(`TopUpNet called back ${url} with ${message.result}`);
  } catch (error) {
    console.log(`TopUpNet could not call back ${url}: ${error.message}`);
  }
}

http.createServer((req, res) => {
  let text = '';
  req.on('data', (piece) => (text += piece));
  req.on('end', () => {
    // 1) A top-up request: answer ACCEPTED now, the result comes later
    if (req.method === 'POST' && req.url === '/topups') {
      const topup = JSON.parse(text);
      res.writeHead(202, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ status: 'ACCEPTED', reference: topup.reference }));

      const failed = topup.msisdn.endsWith('000');
      const message = {
        reference: topup.reference,
        result: failed ? 'FAILURE' : 'SUCCESS',
        reason: failed ? 'Number is not a prepaid line' : undefined,
      };    
       topups.set(topup.reference, 'PENDING');
      setTimeout(async () => {
        topups.set(topup.reference, message.result);
        await callBack(topup.callbackUrl, message);
        if (topup.msisdn.endsWith('222')) {
          await callBack(topup.callbackUrl, message); // the same callback AGAIN (hard case 6)
        }
      }, CALLBACK_DELAY_MS);
      return;
    }
    if (req.method === 'GET' && req.url.startsWith('/topups/')) {
      const status = topups.get(req.url.slice('/topups/'.length)) ?? 'NOT_FOUND';
      res.writeHead(status === 'NOT_FOUND' ? 404 : 200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ status }));
      return;
    }
    // 2) Test helper: a fake "PayLink" inbox that receives callbacks
    if (req.method === 'POST' && req.url === '/test-inbox') {
      inbox.push(JSON.parse(text));
      res.writeHead(200);
      res.end();
      return;
    }
    if (req.method === 'GET' && req.url === '/test-inbox') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(inbox));
      return;
    }

    res.writeHead(404);
    res.end();
  });
}).listen(4003, () => console.log('Fake TopUpNet is running on port 4003'));