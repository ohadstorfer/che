-- The reviews screen before the gift (onboarding step 'proof') reads its list
-- from here, so reviews are changed or added with no app update. Real quotes
-- only, where they were written. Shape: [{ "title", "text", "who", "date"? }],
-- up to 4 shown; an empty or broken list falls back to the app's own copy.
insert into public.app_config (key, value) values ('onboarding_reviews', '[
  {"title": "I love it", "date": "Oct 30", "text": "It really teaches the words people use every day, not textbook stuff.", "who": "Dalia W. · Buenos Aires Expats (Facebook)"},
  {"title": "Finally Argentine Spanish!!", "date": "Nov 12", "text": "The best app I found for learning Argentinian Spanish is Posta.", "who": "Rulo · baexpats.org"},
  {"title": "Recommended on Reddit", "date": "Nov 15", "text": "There is an app now, named Posta. It teaches the Argentinian grammar, slang, accent, culture and speaking.", "who": "AirportBusiness9023 · r/SpanishLearning"}
]'::jsonb)
on conflict (key) do nothing;
