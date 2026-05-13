const ZOHO_TOKEN_URL = 'https://accounts.zoho.eu/oauth/v2/token';
const ZOHO_LEADS_URL = 'https://www.zohoapis.eu/crm/v8/Leads';

async function getAccessToken() {
  const params = new URLSearchParams({
    refresh_token: process.env.ZOHO_REFRESH_TOKEN,
    client_id: process.env.ZOHO_CLIENT_ID,
    client_secret: process.env.ZOHO_CLIENT_SECRET,
    grant_type: 'refresh_token',
  });

  const res = await fetch(`${ZOHO_TOKEN_URL}?${params.toString()}`, {
    method: 'POST',
  });

  if (!res.ok) {
    throw new Error(`Token refresh failed: ${res.status}`);
  }

  const data = await res.json();
  if (!data.access_token) {
    throw new Error('No access_token in Zoho response');
  }
  return data.access_token;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { firstName, lastName, email, phone, preferredTime, timezone } = req.body || {};

  if (!lastName || !email || !phone) {
    return res.status(400).json({ error: 'lastName, email, and phone are required' });
  }

  try {
    const accessToken = await getAccessToken();

    const designation = [
      preferredTime ? `Call time: ${preferredTime}` : null,
      timezone ? `Timezone: ${timezone}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    const leadPayload = {
      data: [
        {
          First_Name: firstName || '',
          Last_Name: lastName,
          Email: email,
          Phone: phone,
          Lead_Source: 'Website',
          Designation: designation || undefined,
        },
      ],
    };

    const zohoRes = await fetch(ZOHO_LEADS_URL, {
      method: 'POST',
      headers: {
        Authorization: `Zoho-oauthtoken ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(leadPayload),
    });

    const zohoData = await zohoRes.json();

    const isDuplicate = zohoData?.data?.[0]?.code === 'DUPLICATE_DATA';
    if (!zohoRes.ok && !isDuplicate) {
      console.error('Zoho error:', zohoData);
      return res.status(502).json({ error: 'Failed to create lead in Zoho CRM' });
    }

    return res.status(200).json({ success: true, data: zohoData });
  } catch (err) {
    console.error('create-lead error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
