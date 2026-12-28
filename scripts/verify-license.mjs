import { randomUUID } from "node:crypto";

const {
  MORROW_VERIFY_UNUSED_TEST_LICENSE: consent,
  MORROW_SANDBOX_LICENSE: key,
  MORROW_SANDBOX_BUSINESS_ID: business,
  MORROW_SANDBOX_PRODUCT_ID: product,
} = process.env;

if (
  consent !== "1" ||
  !key ||
  /[\s\p{Cc}]/u.test(key) ||
  /^dodo_(test|live)_/i.test(key) ||
  Buffer.byteLength(key) > 512 ||
  business !== "bus_0NscM8t9zLaOUIOTpG2vh" ||
  product !== "pdt_0NscQ4OA1MLmPBb45MYKV"
) {
  console.error(
    "Provide an unused Morrow test license, Meetpaw business and product IDs, and MORROW_VERIFY_UNUSED_TEST_LICENSE=1.",
  );
  process.exit(1);
}

const owned = new Set();
const run = randomUUID().slice(0, 8);
const limitReached = Symbol();

class VerificationError extends Error {}

async function request(action, fields) {
  const response = await fetch(
    `https://test.dodopayments.com/licenses/${action}`,
    {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ license_key: key, ...fields }),
    },
  );
  const text = await response.text();
  if (
    action === "activate" &&
    response.status === 422 &&
    /activation/i.test(text) &&
    /limit/i.test(text)
  ) {
    return limitReached;
  }
  if (!response.ok) {
    throw new VerificationError(
      `Dodo ${action} failed (HTTP ${response.status}).`,
    );
  }
  return action === "deactivate" ? undefined : JSON.parse(text);
}

async function validate(id, expected) {
  const result = await request("validate", { license_key_instance_id: id });
  if (result?.valid !== expected) {
    throw new VerificationError(
      "The activation returned an unexpected validation result.",
    );
  }
}

async function activate(slot) {
  const result = await request("activate", {
    name: `Morrow QA ${run} ${slot}`,
  });
  if (result === limitReached) return limitReached;
  if (!result?.id || typeof result.id !== "string" || owned.has(result.id)) {
    throw new VerificationError(
      "Dodo did not return a unique activation. Check the sandbox before retrying.",
    );
  }
  owned.add(result.id);
  if (
    result.business_id !== business ||
    result.product?.product_id !== product ||
    !result.license_key_id
  ) {
    throw new VerificationError(
      "Activation does not match the expected Morrow sandbox license.",
    );
  }
  return result.id;
}

async function verifySlot(slot) {
  const id = await activate(slot);
  if (id === limitReached)
    throw new VerificationError("The required sandbox slot is unavailable.");
  await validate(id, true);
  await validate(id, true);
  return id;
}

async function release(id) {
  await request("deactivate", { license_key_instance_id: id });
  owned.delete(id);
  await validate(id, false);
}

try {
  const first = await verifySlot("A");
  const second = await verifySlot("B");
  if ((await activate("C")) !== limitReached) {
    throw new VerificationError("Dodo permitted a third active Mac.");
  }
  await release(second);
  await verifySlot("D");
  await validate(first, true);
} catch (error) {
  process.exitCode = 1;
  console.error(
    error instanceof VerificationError
      ? error.message
      : "Request outcome uncertain. Inspect the sandbox before retrying.",
  );
} finally {
  for (const id of owned) {
    try {
      await release(id);
    } catch {
      process.exitCode = 1;
      console.error(
        "Cleanup unconfirmed. Inspect sandbox activations before retrying.",
      );
    }
  }
}

if (!process.exitCode) {
  console.log(
    "Dodo Test Mode passed. Product binding, two Macs, third rejection, slot reuse and cleanup verified.",
  );
}
