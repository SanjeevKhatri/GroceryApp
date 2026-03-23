const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  'https://ogiugavnwyugxubknbpw.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9naXVnYXZud3l1Z3h1YmtuYnB3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyMjMwNjQsImV4cCI6MjA4OTc5OTA2NH0.pftyonMM8qlZGytPtz2G--tRtCdgmzJQwtrFF242ll4'
);

async function test() {
  const { data, error } = await supabase
      .from('household_members')
      .select('households (*)')
      .limit(1);
  console.log("Error:", error);
  console.log("Data:", data);
}
test();
