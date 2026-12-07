# Change request: ElectroCo API v2

## What ElectroCo changed (brief section 2.4)
| | v1 (before) | v2 (now) |
|---|---|---|
| Paths | `/v1/bills/:meter`, `/v1/payments`, `/v1/payments/:ref` | `/v2/bills/:meter_id`, `/v2/transactions`, `/v2/transactions/:transaction_id` |
| Field names | `reference`, `meterNumber`, `amount`, `status: PAID`, `amountDue` | `transaction_id`, `meter_id`, `amount_piasters`, `state: SETTLED`, `due_piasters` |
| Amounts | Pounds (`350`) | Piasters (`35000`) |
| Security | None | Every request signed: `x-electroco-timestamp` + `x-electroco-signature` = HMAC-SHA256 of `timestamp.METHOD.path.body` with a shared secret. Unsigned or wrongly signed requests get `401 BAD_SIGNATURE` |

## Files changed
| File | Why |
|---|---|
| `src/biller-integration/adapters/electroco.adapter.ts` | **The only production change to PayLink's logic.** New paths and field names, pounds ⇄ piasters, request signing |
| `src/biller-integration/biller-registry.ts` | Passes the signing secret (`ELECTROCO_SIGNING_SECRET`) to the adapter: configuration |
| `docker-compose.yml` | Adds `ELECTROCO_SIGNING_SECRET` to the app and the mock: configuration |
| `src/biller-integration/adapters/electroco.adapter.spec.ts` | Tests for signing, piasters and v2 field names |
| `mock-billers/server.js` | The fake ElectroCo now speaks v2 and checks signatures (it plays the role of the real ElectroCo) |
| `test/global-setup.ts` | Detects the mock through its new `/health` route |

## Files NOT changed
Everything else, including:
- `src/payments/**` (payment flow, State, Command, events)
- `src/fees/**`, `src/fraud/**`, `src/wallets/**`, `src/catalog/**`, `src/customers/**`, `src/notifications/**`, `src/reconciliation/**`
- `src/biller-integration/interfaces/biller-adapter.interface.ts`, `biller-adapter.factory.ts`, `biller-integration.service.ts`
- The other adapters (`aquaco.adapter.ts`, `topupnet.adapter.ts`)

PayLink still calls `billers.payAccount('ElectroCo', reference, accountNumber, '350.00')` and still
gets back `CONFIRMED`, `REFUSED`, `ACCEPTED` or `TIMEOUT`. The Adapter pattern hides the new
API completely.

## Proof
- `git diff --stat` for the change commit lists only the files above.
- All 316 tests pass, including the existing ElectroCo tests (inquiry, payment, unknown meter,
  hard case 2 timeout, re-query), which now run against the v2 mock.
- Running the app: an ElectroCo payment completes; an unsigned call to ElectroCo returns
  `401 BAD_SIGNATURE`.
