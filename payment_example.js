/**
 * ====================================================================
 *             MATANGAZO POINT - TANZANIA PAYMENT GATEWAY
 *          MFANO WA MUUNGANISHO WA MALIPO HALISI (STK PUSH)
 * ====================================================================
 * 
 * Faili hili ni mwongozo na mfano wa vitendo (Code Example) wa jinsi ya
 * kuunganisha soko lako la matangazo na lango la malipo halisi nchini 
 * Tanzania (kama vile AzamPay, Selcom, au Flutterwave) ili ujumbe wa 
 * kuingiza Namba ya Siri (STK Push) uende moja kwa moja kwenye simu ya mteja.
 * 
 * VYOMBO VINAVYOHITAJIKA ILI UPATE MALIPO HALISI:
 * 1. Akaunti ya Selcom au AzamPay Merchant (Jisajili kwenye tovuti zao).
 * 2. Kupata "Live API Key", "Client ID" au "Secret Key".
 * 3. Cheti cha Biashara au TIN (mifumo mingi inahitaji ili kuruhusu "Live payments").
 */

import express from 'express';
import fetch from 'node-fetch'; // Au kutumia 'axios' ya kawaida

const app = express();
app.use(express.json());

// CONFIGURATION: Weka siri zako za soko hapa (Unapata kutoka AzamPay/Selcom)
const AZAMPAY_MERCHANT_ID = process.env.AZAMPAY_MERCHANT_ID || 'yako_halisi';
const AZAMPAY_API_KEY = process.env.AZAMPAY_API_KEY || 'api_key_yako_ya_live';
const AZAMPAY_BASE_URL = 'https://api.azampay.co.tz'; // Endpoint ya Live ya AzamPay

/**
 * 1. ENDPOINT YA KUANZISHA MALIPO (STK PUSH / USSD PROMPT)
 * Endpoint hii inaitwa kutoka kwa App (React) wakati mteja anapobofya "LIPA SASA".
 * Inatuma ombi salama kwenda AzamPay, na AzamPay inatuma ujumbe wa kuingiza PIN kwenye simu ya mteja.
 */
app.post('/api/payments/checkout-real', async (req, res) => {
  try {
    const { userId, adId, amount, phone, provider } = req.body;

    if (!userId || !adId || !amount || !phone || !provider) {
      return res.status(400).json({ error: 'Taarifa zote zinahitajika' });
    }

    // Hakikisha namba ya simu ipo kwenye mfumo wa 255 (Mfano: 255712345678)
    let formattedPhone = phone.replace(/[\s-+]/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '255' + formattedPhone.substring(1);
    } else if (!formattedPhone.startsWith('255')) {
      formattedPhone = '255' + formattedPhone;
    }

    // Ramani ya mifumo ya malipo ya simu (Telecom providers)
    let channel = 'Airtel';
    if (provider === 'mpesa') channel = 'Vodacom';
    else if (provider === 'tigopesa') channel = 'Tigo';
    else if (provider === 'halopesa') channel = 'Halotel';

    console.log(`[Malipo] Kuanzisha STK Push kwa namba: ${formattedPhone} kupitia ${channel}`);

    // Kutengeneza Payload ya AzamPay
    const paymentPayload = {
      clientId: AZAMPAY_MERCHANT_ID,
      amount: amount.toString(), // Kiasi cha fedha (Mfano: "5000")
      mobile: formattedPhone,    // Namba ya simu ya mteja (2557xxxxxxxx)
      externalId: `TXN-${Date.now()}`, // Namba ya upekee ya muamala wako
      currency: 'TZS',           // Sarafu ya Tanzania
      provider: channel,         // Vodacom, Tigo, Airtel, au Halotel
      additionalProperties: {
        adId: adId,
        userId: userId
      }
    };

    // Kutuma ombi halisi kwenye Lango la Malipo (AzamPay)
    const response = await fetch(`${AZAMPAY_BASE_URL}/azampay/mno/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AZAMPAY_API_KEY}` // API Key ya kulinda mawasiliano
      },
      body: JSON.stringify(paymentPayload)
    });

    const result = await response.json();

    if (response.ok && result.success) {
      // Ombi limepokelewa vizuri! Mteja sasa hivi atapokea Ujumbe wa Kuingiza PIN kwenye skrini yake ya simu.
      return res.status(200).json({
        success: true,
        message: 'STK Push imetumwa kikamilifu kwenye simu ya mteja! Tafadhali weka PIN.',
        transactionId: result.transactionId || paymentPayload.externalId
      });
    } else {
      console.error('[Malipo] Imeshindikana kuanzisha STK Push:', result);
      return res.status(500).json({
        error: 'Imeshindikana kutuma ombi la malipo kwenye simu. Jaribu tena au wasiliana na usaidizi.',
        details: result
      });
    }

  } catch (error) {
    console.error('[Malipo] Error halisi ya mfumo:', error);
    return res.status(500).json({ error: 'Mtatizo ya kiufundi kwenye server ya malipo.' });
  }
});


/**
 * 2. WEBHOOK ENDPOINT (KIUNGO CHA KUREJESHA MAJIBU HALISI KUTOKA KWENYE MTANDAO)
 * Mara tu baada ya mteja kuingiza namba yake ya siri kwenye simu yake, kampuni ya simu 
 * inakatisha fedha na mfumo wa AzamPay/Selcom unatuma majibu ya papo hapo (Webhook) 
 * kurudi kwenye tovuti yako kupitia Endpoint hii.
 * 
 * NOTE: Endpoint hii inatakiwa kuwa PUBLIC na iweze kufikiwa kwenye "Live server" yako.
 */
app.post('/api/payments/webhook', async (req, res) => {
  try {
    const { transactionId, status, amount, externalId, provider, additionalProperties } = req.body;

    console.log(`[Webhook] Malipo mapya yamepokelewa kutoka AzamPay! Ref: ${transactionId}, Hali: ${status}`);

    // 1. Hakikisha muamala umefanikiwa kikamilifu
    if (status === 'SUCCESS' || status === 'COMPLETED') {
      
      const adId = additionalProperties ? additionalProperties.adId : null;
      const userId = additionalProperties ? additionalProperties.userId : null;

      if (adId) {
        // Hapa utafanya mabadiliko kwenye Database yako (db.json au SQL) ili kulinda akaunti na ad ya mtumiaji
        console.log(`[Webhook] KUIDHINISHA TANGAZO: Kufanikisha ad ID: ${adId} kuwa ya VIP/Premium!`);
        
        // Mfano wa kubadilisha ad status katika Database:
        // const db = DB.get();
        // const adIdx = db.ads.findIndex(a => a.id === adId);
        // if (adIdx !== -1) {
        //   db.ads[adIdx].isPremium = true; // Weka tangazo kuwa VIP
        //   db.payments.push({ id: transactionId, userId, adId, amount, status: 'success', createdAt: new Date().toISOString() });
        //   DB.write(db);
        // }
      }

      // Rejesha majibu mazuri kwa AzamPay ili wasitume muamala huu tena
      return res.status(200).json({ status: 'ACCEPTED', message: 'Malipo yamepokewa kikamilifu na tangazo limewashwa.' });
    }

    // Kama muamala umefeli
    return res.status(200).json({ status: 'ACKNOWLEDGED', message: 'Malipo yamefeli lakini webhook imefika.' });

  } catch (error) {
    console.error('[Webhook] Makosa ya Webhook callback:', error);
    return res.status(500).json({ error: 'Mtatizo ya kiufundi' });
  }
});

app.listen(3001, () => {
  console.log('Server ya majaribio ya malipo inaendesha kwenye port 3001');
});
