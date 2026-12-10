import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1796941443058 implements MigrationInterface {
  name = 'InitialSchema1796941443058';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "refresh_tokens" ("id" SERIAL NOT NULL, "userId" character varying NOT NULL, "refreshToken" text NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_610102b60fea1455310ccd299de" UNIQUE ("userId"), CONSTRAINT "PK_7d8bee0204106019488c4c50ffa" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "services" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "requiredFields" jsonb NOT NULL, "minAmount" numeric(14,2) NOT NULL, "maxAmount" numeric(14,2) NOT NULL, "isActive" boolean NOT NULL DEFAULT true, "billerId" integer NOT NULL, CONSTRAINT "UQ_services_biller_name" UNIQUE ("billerId", "name"), CONSTRAINT "PK_ba2d347a3168a296416c6c5ccb2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."billers_protocol_enum" AS ENUM('REST', 'SOAP', 'CALLBACK', 'BATCH')`,
    );
    await queryRunner.query(
      `CREATE TABLE "billers" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "protocol" "public"."billers_protocol_enum" NOT NULL, "isActive" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_c5123ac8b3601808f483728ab5c" UNIQUE ("name"), CONSTRAINT "PK_a2c61be5b839c0667a9693bf57c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."customers_role_enum" AS ENUM('admin', 'user', 'agent', 'support_employee')`,
    );
    await queryRunner.query(
      `CREATE TABLE "customers" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "email" character varying NOT NULL, "phoneNumber" character varying NOT NULL, "isVerified" boolean NOT NULL DEFAULT false, "isBlocked" boolean NOT NULL DEFAULT false, "blockedUntil" TIMESTAMP, "password" character varying NOT NULL, "role" "public"."customers_role_enum" NOT NULL DEFAULT 'user', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_8536b8b85c06969f84f0c098b03" UNIQUE ("email"), CONSTRAINT "UQ_3e418bff40d3abac5642cd5d398" UNIQUE ("phoneNumber"), CONSTRAINT "PK_133ec679a801fab5e070f73d3ea" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "biller_fee_promotions" ("id" SERIAL NOT NULL, "startDate" date NOT NULL, "endDate" date NOT NULL, "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "billerId" integer NOT NULL, CONSTRAINT "PK_89d76419fa7da3841f71fe251c8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."fee_configurations_calculationtype_enum" AS ENUM('fixed', 'percentage_minimum', 'threshold')`,
    );
    await queryRunner.query(
      `CREATE TABLE "fee_configurations" ("id" SERIAL NOT NULL, "calculationType" "public"."fee_configurations_calculationtype_enum" NOT NULL, "fixedAmount" numeric(14,2), "percentageBasisPoints" integer, "minimumFee" numeric(14,2), "thresholdAmount" numeric(14,2), "feeAtOrBelowThreshold" numeric(14,2), "feeAboveThreshold" numeric(14,2), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "serviceId" integer NOT NULL, CONSTRAINT "REL_02f482f3e0407de3a099db4f78" UNIQUE ("serviceId"), CONSTRAINT "PK_fc4d2c0cbf9dde4bdc5af2482c8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."notifications_type_enum" AS ENUM('PAYMENT_COMPLETED', 'PAYMENT_FAILED', 'PAYMENT_UNKNOWN')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."notifications_channel_enum" AS ENUM('SMS', 'EMAIL', 'PUSH')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."notifications_status_enum" AS ENUM('PENDING', 'SENT', 'UNDELIVERED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "notifications" ("id" SERIAL NOT NULL, "paymentId" integer, "customerId" integer, "type" "public"."notifications_type_enum" NOT NULL, "channel" "public"."notifications_channel_enum" NOT NULL, "recipient" text NOT NULL, "message" text NOT NULL, "lastError" text, "status" "public"."notifications_status_enum" NOT NULL DEFAULT 'PENDING', "attempts" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "payment_audit_logs" ("id" SERIAL NOT NULL, "action" character varying(128) NOT NULL, "paymentId" integer, "actorCustomerId" integer, "details" text NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_1f3c2d028e1ec2c6e889bf3e4b6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payments_status_enum" AS ENUM('Initiated', 'FundsHeld', 'SentToBiller', 'Completed', 'Failed', 'Unknown', 'Rejected', 'Refunded')`,
    );
    await queryRunner.query(
      `CREATE TABLE "payments" ("id" SERIAL NOT NULL, "reference" character varying(128) NOT NULL, "idempotencyKey" character varying(128) NOT NULL, "accountNumber" character varying(128) NOT NULL, "billReference" character varying(128), "billAmount" numeric(14,2) NOT NULL, "feeAmount" numeric(14,2) NOT NULL, "totalAmount" numeric(14,2) NOT NULL, "commissionAmount" numeric(14,2) NOT NULL DEFAULT '0.00', "status" "public"."payments_status_enum" NOT NULL DEFAULT 'Initiated', "failureReason" text, "retryCount" integer NOT NULL DEFAULT '0', "unknownAt" TIMESTAMP, "nextRetryAt" TIMESTAMP, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "customerId" integer NOT NULL, "agentId" integer, "serviceId" integer NOT NULL, CONSTRAINT "UQ_866ddee0e17d9385b4e3b86851d" UNIQUE ("reference"), CONSTRAINT "UQ_743b9fb1d2a059f2f7860418e4e" UNIQUE ("idempotencyKey"), CONSTRAINT "PK_197ab7af18c93fbb0c9b28b4a59" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_status_history_fromstatus_enum" AS ENUM('Initiated', 'FundsHeld', 'SentToBiller', 'Completed', 'Failed', 'Unknown', 'Rejected', 'Refunded')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_status_history_tostatus_enum" AS ENUM('Initiated', 'FundsHeld', 'SentToBiller', 'Completed', 'Failed', 'Unknown', 'Rejected', 'Refunded')`,
    );
    await queryRunner.query(
      `CREATE TABLE "payment_status_history" ("id" SERIAL NOT NULL, "fromStatus" "public"."payment_status_history_fromstatus_enum", "toStatus" "public"."payment_status_history_tostatus_enum" NOT NULL, "reason" text, "changedAt" TIMESTAMP NOT NULL DEFAULT now(), "paymentId" integer NOT NULL, CONSTRAINT "PK_d128a1857cf1b233d05f823d05e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "reconciliation_reports" ("id" SERIAL NOT NULL, "billerName" character varying(128) NOT NULL, "settlementDate" date NOT NULL, "settlementRows" integer NOT NULL, "matchedCount" integer NOT NULL, "differences" jsonb NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_12ad01f5998711edaac25681bf4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "reconciliation_records" ("id" SERIAL NOT NULL, "reference" character varying(128) NOT NULL, "billerName" character varying(128) NOT NULL, "billAmount" numeric(14,2) NOT NULL, "status" character varying(16) NOT NULL, "lastEventAt" TIMESTAMP NOT NULL, CONSTRAINT "UQ_420499acfea1a1f9c7a6ae0f8ce" UNIQUE ("reference"), CONSTRAINT "PK_a162c367890edb228157c87dc41" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "wallets" ("id" SERIAL NOT NULL, "currency" character varying(3) NOT NULL DEFAULT 'EGP', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "customerId" integer NOT NULL, CONSTRAINT "REL_014befecbbc1dc6f0c649e3357" UNIQUE ("customerId"), CONSTRAINT "PK_8402e5df5a30a229380e83e4f7e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."wallet_ledger_entries_type_enum" AS ENUM('top_up', 'hold', 'release', 'capture', 'refund')`,
    );
    await queryRunner.query(
      `CREATE TABLE "wallet_ledger_entries" ("id" SERIAL NOT NULL, "type" "public"."wallet_ledger_entries_type_enum" NOT NULL, "amount" numeric(14,2) NOT NULL, "availableDelta" numeric(14,2) NOT NULL, "heldDelta" numeric(14,2) NOT NULL, "source" character varying(24), "idempotencyKey" character varying(128) NOT NULL, "reference" character varying(128), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "walletId" integer NOT NULL, "performedByCustomerId" integer NOT NULL, CONSTRAINT "PK_d18ec2600fc04a812dc53af2be1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_wallet_ledger_wallet_created" ON "wallet_ledger_entries"  ("walletId", "createdAt") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_wallet_ledger_wallet_idempotency" ON "wallet_ledger_entries"  ("walletId", "idempotencyKey") `,
    );
    await queryRunner.query(
      `ALTER TABLE "services" ADD CONSTRAINT "FK_8677dc220d564c616a3f565c9ab" FOREIGN KEY ("billerId") REFERENCES "billers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "biller_fee_promotions" ADD CONSTRAINT "FK_4170b2f1380adea69663e8e9532" FOREIGN KEY ("billerId") REFERENCES "billers"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "fee_configurations" ADD CONSTRAINT "FK_02f482f3e0407de3a099db4f783" FOREIGN KEY ("serviceId") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "payments" ADD CONSTRAINT "FK_824be6feda5e655c49c4e0c534b" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "payments" ADD CONSTRAINT "FK_ae67b32be4b3185775ae72db688" FOREIGN KEY ("agentId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "payments" ADD CONSTRAINT "FK_7600aa630b6bf8732e8b91cebd8" FOREIGN KEY ("serviceId") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_status_history" ADD CONSTRAINT "FK_35fccd7ab629169fcc761d65e2a" FOREIGN KEY ("paymentId") REFERENCES "payments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "wallets" ADD CONSTRAINT "FK_014befecbbc1dc6f0c649e33572" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "wallet_ledger_entries" ADD CONSTRAINT "FK_8e50f3f4425d99d4060af1888bc" FOREIGN KEY ("walletId") REFERENCES "wallets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "wallet_ledger_entries" ADD CONSTRAINT "FK_498196cc1744c59cd279b076f70" FOREIGN KEY ("performedByCustomerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "wallet_ledger_entries" DROP CONSTRAINT "FK_498196cc1744c59cd279b076f70"`,
    );
    await queryRunner.query(
      `ALTER TABLE "wallet_ledger_entries" DROP CONSTRAINT "FK_8e50f3f4425d99d4060af1888bc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "wallets" DROP CONSTRAINT "FK_014befecbbc1dc6f0c649e33572"`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_status_history" DROP CONSTRAINT "FK_35fccd7ab629169fcc761d65e2a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "payments" DROP CONSTRAINT "FK_7600aa630b6bf8732e8b91cebd8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "payments" DROP CONSTRAINT "FK_ae67b32be4b3185775ae72db688"`,
    );
    await queryRunner.query(
      `ALTER TABLE "payments" DROP CONSTRAINT "FK_824be6feda5e655c49c4e0c534b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "fee_configurations" DROP CONSTRAINT "FK_02f482f3e0407de3a099db4f783"`,
    );
    await queryRunner.query(
      `ALTER TABLE "biller_fee_promotions" DROP CONSTRAINT "FK_4170b2f1380adea69663e8e9532"`,
    );
    await queryRunner.query(
      `ALTER TABLE "services" DROP CONSTRAINT "FK_8677dc220d564c616a3f565c9ab"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."UQ_wallet_ledger_wallet_idempotency"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_wallet_ledger_wallet_created"`,
    );
    await queryRunner.query(`DROP TABLE "wallet_ledger_entries"`);
    await queryRunner.query(
      `DROP TYPE "public"."wallet_ledger_entries_type_enum"`,
    );
    await queryRunner.query(`DROP TABLE "wallets"`);
    await queryRunner.query(`DROP TABLE "reconciliation_records"`);
    await queryRunner.query(`DROP TABLE "reconciliation_reports"`);
    await queryRunner.query(`DROP TABLE "payment_status_history"`);
    await queryRunner.query(
      `DROP TYPE "public"."payment_status_history_tostatus_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."payment_status_history_fromstatus_enum"`,
    );
    await queryRunner.query(`DROP TABLE "payments"`);
    await queryRunner.query(`DROP TYPE "public"."payments_status_enum"`);
    await queryRunner.query(`DROP TABLE "payment_audit_logs"`);
    await queryRunner.query(`DROP TABLE "notifications"`);
    await queryRunner.query(`DROP TYPE "public"."notifications_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."notifications_channel_enum"`);
    await queryRunner.query(`DROP TYPE "public"."notifications_type_enum"`);
    await queryRunner.query(`DROP TABLE "fee_configurations"`);
    await queryRunner.query(
      `DROP TYPE "public"."fee_configurations_calculationtype_enum"`,
    );
    await queryRunner.query(`DROP TABLE "biller_fee_promotions"`);
    await queryRunner.query(`DROP TABLE "customers"`);
    await queryRunner.query(`DROP TYPE "public"."customers_role_enum"`);
    await queryRunner.query(`DROP TABLE "billers"`);
    await queryRunner.query(`DROP TYPE "public"."billers_protocol_enum"`);
    await queryRunner.query(`DROP TABLE "services"`);
    await queryRunner.query(`DROP TABLE "refresh_tokens"`);
  }
}
