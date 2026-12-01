-- Profile identity fields: username / phone_number / gender
ALTER TABLE "profiles" ADD COLUMN     "username" TEXT,
ADD COLUMN     "phone_number" TEXT,
ADD COLUMN     "gender" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "profiles_username_key" ON "profiles"("username");