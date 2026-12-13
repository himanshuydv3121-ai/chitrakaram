// Supabase connection for Chitrakaram.
// The anon key is designed to be public; your data is protected by the row-level security rules in supabase/schema.sql.
// NEVER put the service_role key in this file or anywhere in the website code.
window.PW=window.PW||{};
PW.SUPABASE={
  url:'https://ayprnaqhvpvhauispsao.supabase.co',
  key:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF5cHJuYXFodnB2aGF1aXNwc2FvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4MjA3NzYsImV4cCI6MjExMTM5Njc3Nn0.Vl4PF6gLQ_Gh1g_D_HOVld1HBXYb51AabwdC2i6J04w'
};

// Ads (Google AdSense). Leave empty until your AdSense account is approved.
// While empty, visitors see NO ad box at all; only the owner sees a labelled placeholder.
//   client: your publisher id, like 'ca-pub-1234567890123456'
//   slot:   the ad unit id used on every page, like '1234567890'
//   slots:  optional different ad unit per page, like {home:'111', templates:'222'}
PW.ADS={client:'',slot:'',slots:{}};

// Stock photos in the editor (Photos tab). Needs the PEXELS_API_KEY secret on the stock-search Edge Function.
// The tab appears only for signed-in members and only when a source answers. Pixabay stays off until its previews work.
PW.STOCK_ON=true;
PW.STOCK_PIXABAY=false;
