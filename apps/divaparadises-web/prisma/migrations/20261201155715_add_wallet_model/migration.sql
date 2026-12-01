-- CreateTable
CREATE TABLE "wallets" (
    "id" UUID NOT NULL,
    "member_id" UUID NOT NULL,
    "balance" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'USD',

    CONSTRAINT "wallets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "wallets_member_id_key" ON "wallets"("member_id");

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "members"("id") ON DELETE CASCADE ON UPDATE CASCADE;
