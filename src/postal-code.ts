export interface PostalAddress {
  city: string;
  district: string;
  state: string;
}

export type PostalLookupStatus = 'idle' | 'loading' | 'success' | 'not-found' | 'error';

interface PostalPostOffice {
  Name: string;
  District: string;
  State: string;
  Block: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parsePostalPostOffice(value: unknown): PostalPostOffice | null {
  if (
    !isRecord(value) ||
    typeof value.Name !== 'string' ||
    typeof value.District !== 'string' ||
    typeof value.State !== 'string'
  ) {
    return null;
  }

  const block = typeof value.Block === 'string' ? value.Block.trim() : '';

  return {
    Name: value.Name.trim(),
    District: value.District.trim(),
    State: value.State.trim(),
    Block: block.toLowerCase() === 'na' ? '' : block,
  };
}

export async function lookupPostalAddress(
  pincode: string,
  signal: AbortSignal
): Promise<PostalAddress | null> {
  const response = await fetch(
    `https://api.postalpincode.in/pincode/${pincode}`,
    { signal }
  );
  if (!response.ok) {
    throw new Error(`PIN code lookup failed with status ${response.status}`);
  }

  const payload: unknown = await response.json();
  if (!Array.isArray(payload) || payload.length === 0 || !isRecord(payload[0])) {
    throw new Error('PIN code lookup returned an invalid response');
  }

  const result = payload[0];
  if (result.Status !== 'Success' || !Array.isArray(result.PostOffice)) {
    return null;
  }

  const office = result.PostOffice
    .map(parsePostalPostOffice)
    .find((candidate) => candidate !== null);
  if (!office) return null;

  return {
    city: office.Block || office.Name,
    district: office.District,
    state: office.State,
  };
}
