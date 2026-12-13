-- Registo sem código por SMS/e-mail: a conta fica ativa logo na inscrição e a
-- recuperação da palavra-passe usa um código de recuperação mostrado uma única vez.

-- Contas que estavam à espera do código: ativas (adultos) ou à espera do consentimento parental (menores)
UPDATE "User" SET "status" = CASE
  WHEN "birthDate" > (CURRENT_DATE - INTERVAL '18 years') THEN 'PENDING_CONSENT'::"AccountStatus"
  ELSE 'ACTIVE'::"AccountStatus"
END
WHERE "status" = 'PENDING_VERIFICATION';

-- AlterEnum
BEGIN;
CREATE TYPE "AccountStatus_new" AS ENUM ('PENDING_CONSENT', 'ACTIVE', 'SUSPENDED');
ALTER TABLE "public"."User" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "status" TYPE "AccountStatus_new" USING ("status"::text::"AccountStatus_new");
ALTER TYPE "AccountStatus" RENAME TO "AccountStatus_old";
ALTER TYPE "AccountStatus_new" RENAME TO "AccountStatus";
DROP TYPE "public"."AccountStatus_old";
ALTER TABLE "User" ALTER COLUMN "status" SET DEFAULT 'ACTIVE';
COMMIT;

-- DropForeignKey
ALTER TABLE "OtpCode" DROP CONSTRAINT "OtpCode_userId_fkey";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "recoveryHash" TEXT,
ALTER COLUMN "status" SET DEFAULT 'ACTIVE';

-- DropTable
DROP TABLE "OtpCode";

