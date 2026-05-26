-- =========================================
-- DEFAULT RECIPES (is_default = true)
-- =========================================

-- 1. OATMEAL WITH BANANA
insert into recipes (id, user_id, name, calories, protein, fat, carbs, is_default)
values (gen_random_uuid(), null, 'Oatmeal with Banana', 350, 12, 8, 60, true);

insert into recipe_steps (recipe_id, step_number, description)
select id, 1, 'Boil oats in milk or water for 5 minutes'
from recipes
where name = 'Oatmeal with Banana';

insert into recipe_steps (recipe_id, step_number, description)
select id, 2, 'Slice banana and add on top'
from recipes
where name = 'Oatmeal with Banana';

insert into recipe_steps (recipe_id, step_number, description)
select id, 3, 'Optional: add honey or nuts for extra taste'
from recipes
where name = 'Oatmeal with Banana';


-- 2. SCRAMBLED EGGS WITH TOAST
insert into recipes (id, user_id, name, calories, protein, fat, carbs, is_default)
values (gen_random_uuid(), null, 'Scrambled Eggs with Toast', 420, 25, 22, 30, true);

insert into recipe_steps (recipe_id, step_number, description)
select id, 1, 'Crack eggs into a bowl and whisk'
from recipes
where name = 'Scrambled Eggs with Toast';

insert into recipe_steps (recipe_id, step_number, description)
select id, 2, 'Cook eggs on low heat with butter'
from recipes
where name = 'Scrambled Eggs with Toast';

insert into recipe_steps (recipe_id, step_number, description)
select id, 3, 'Toast bread and serve together'
from recipes
where name = 'Scrambled Eggs with Toast';


-- 3. YOGURT BERRY BOWL
insert into recipes (id, user_id, name, calories, protein, fat, carbs, is_default)
values (gen_random_uuid(), null, 'Yogurt Berry Bowl', 280, 15, 10, 35, true);

insert into recipe_steps (recipe_id, step_number, description)
select id, 1, 'Add Greek yogurt to a bowl'
from recipes
where name = 'Yogurt Berry Bowl';

insert into recipe_steps (recipe_id, step_number, description)
select id, 2, 'Add fresh berries on top'
from recipes
where name = 'Yogurt Berry Bowl';

insert into recipe_steps (recipe_id, step_number, description)
select id, 3, 'Optional: add granola or honey'
from recipes
where name = 'Yogurt Berry Bowl';


-- 4. CHICKEN RICE BOWL
insert into recipes (id, user_id, name, calories, protein, fat, carbs, is_default)
values (gen_random_uuid(), null, 'Chicken Rice Bowl', 600, 45, 18, 70, true);

insert into recipe_steps (recipe_id, step_number, description)
select id, 1, 'Cook rice until soft'
from recipes
where name = 'Chicken Rice Bowl';

insert into recipe_steps (recipe_id, step_number, description)
select id, 2, 'Grill chicken breast with spices'
from recipes
where name = 'Chicken Rice Bowl';

insert into recipe_steps (recipe_id, step_number, description)
select id, 3, 'Combine rice, chicken and vegetables in a bowl'
from recipes
where name = 'Chicken Rice Bowl';


-- 5. GREEK SALAD
insert into recipes (id, user_id, name, calories, protein, fat, carbs, is_default)
values (gen_random_uuid(), null, 'Greek Salad with Feta', 350, 12, 25, 20, true);

insert into recipe_steps (recipe_id, step_number, description)
select id, 1, 'Chop tomatoes, cucumber, and onion'
from recipes
where name = 'Greek Salad with Feta';

insert into recipe_steps (recipe_id, step_number, description)
select id, 2, 'Add feta cheese and olives'
from recipes
where name = 'Greek Salad with Feta';

insert into recipe_steps (recipe_id, step_number, description)
select id, 3, 'Drizzle olive oil and mix gently'
from recipes
where name = 'Greek Salad with Feta';


-- 6. PASTA WITH TOMATO SAUCE
insert into recipes (id, user_id, name, calories, protein, fat, carbs, is_default)
values (gen_random_uuid(), null, 'Pasta with Tomato Sauce', 550, 18, 15, 85, true);

insert into recipe_steps (recipe_id, step_number, description)
select id, 1, 'Cook pasta in salted water'
from recipes
where name = 'Pasta with Tomato Sauce';

insert into recipe_steps (recipe_id, step_number, description)
select id, 2, 'Prepare tomato sauce with garlic and olive oil'
from recipes
where name = 'Pasta with Tomato Sauce';

insert into recipe_steps (recipe_id, step_number, description)
select id, 3, 'Mix pasta with sauce and serve'
from recipes
where name = 'Pasta with Tomato Sauce';


-- 7. SALMON WITH POTATOES
insert into recipes (id, user_id, name, calories, protein, fat, carbs, is_default)
values (gen_random_uuid(), null, 'Salmon with Potatoes', 650, 40, 30, 45, true);

insert into recipe_steps (recipe_id, step_number, description)
select id, 1, 'Bake salmon with herbs and lemon'
from recipes
where name = 'Salmon with Potatoes';

insert into recipe_steps (recipe_id, step_number, description)
select id, 2, 'Boil or roast potatoes'
from recipes
where name = 'Salmon with Potatoes';

insert into recipe_steps (recipe_id, step_number, description)
select id, 3, 'Serve together with vegetables'
from recipes
where name = 'Salmon with Potatoes';


-- 8. COTTAGE CHEESE HONEY
insert into recipes (id, user_id, name, calories, protein, fat, carbs, is_default)
values (gen_random_uuid(), null, 'Cottage Cheese with Honey', 220, 20, 8, 18, true);

insert into recipe_steps (recipe_id, step_number, description)
select id, 1, 'Place cottage cheese in a bowl'
from recipes
where name = 'Cottage Cheese with Honey';

insert into recipe_steps (recipe_id, step_number, description)
select id, 2, 'Add honey on top'
from recipes
where name = 'Cottage Cheese with Honey';

insert into recipe_steps (recipe_id, step_number, description)
select id, 3, 'Optional: add nuts or fruit'
from recipes
where name = 'Cottage Cheese with Honey';


-- 9. PEANUT BUTTER TOAST
insert into recipes (id, user_id, name, calories, protein, fat, carbs, is_default)
values (gen_random_uuid(), null, 'Peanut Butter Toast', 300, 10, 18, 25, true);

insert into recipe_steps (recipe_id, step_number, description)
select id, 1, 'Toast bread slices'
from recipes
where name = 'Peanut Butter Toast';

insert into recipe_steps (recipe_id, step_number, description)
select id, 2, 'Spread peanut butter evenly'
from recipes
where name = 'Peanut Butter Toast';

insert into recipe_steps (recipe_id, step_number, description)
select id, 3, 'Add banana slices if desired'
from recipes
where name = 'Peanut Butter Toast';