-- The latest answer of each user to each question.
-- "Fresh" and "Mistakes" both use it, so the rule is written only once.
create view latest_answers as
select distinct on (t.user_id, tq.question_id)
  t.user_id,
  tq.question_id,
  o.is_correct
from test_questions tq
join tests t on t.id = tq.test_id
join options o on o.id = tq.option_id -- leaves out questions without an answer
order by t.user_id, tq.question_id, tq.answered_at desc;
