window.TRACKER_DATA = {
  userName: "Sakthi",
  slotProtein: [0, 0, 30, 22, 36, 0, 10, 16, 0, 26, 0, 0], // sum = 140g (55kg -> 70kg Lean Muscle, 9AM-7PM Office)
  slotTimesHour: [5.75, 6.0, 7.75, 8.25, 13.5, 15.5, 16.5, 19.0, 19.33, 19.75, 21.0, 21.5],
  foodColors: {
    eggs_poultry:     { name: "Eggs & Chicken",          color: "#A16207", tint: "rgba(161, 98, 7, 0.25)",   light: "#FEF9C3" },
    dryfish_liver:    { name: "Dry Fish & Liver",        color: "#0369A1", tint: "rgba(3, 105, 161, 0.25)",  light: "#E0F2FE" },
    milk_curd:        { name: "Milk & Homemade Curd",    color: "#0284C7", tint: "rgba(2, 132, 199, 0.24)",  light: "#EAF6FF" },
    juice_mix:        { name: "Beet+Carrot+Amla+Pulp",   color: "#BE185D", tint: "rgba(190, 24, 93, 0.24)",  light: "#FCE7F3" },
    moringa_greens:   { name: "Hot Moringa Water",       color: "#15803D", tint: "rgba(21, 128, 61, 0.25)",  light: "#DCFCE7" },
    crucifer_veg:     { name: "Cabbage, Cauli & Beans",  color: "#4D7C0F", tint: "rgba(77, 124, 15, 0.25)",  light: "#ECFCCB" },
    vitc_fruits:      { name: "Amla, Guava & Lemon",     color: "#EA580C", tint: "rgba(234, 88, 12, 0.25)",  light: "#FFEDE2" },
    daily_pulses:     { name: "Morning Pulses",          color: "#9A3412", tint: "rgba(154, 52, 18, 0.25)",  light: "#F9EBDD" },
    seeds_nuts:       { name: "Roasted 3-Seed Milk Mix", color: "#64748B", tint: "rgba(100, 116, 139, 0.25)",light: "#F1F5F9" },
    fruits_pantry:    { name: "Roasted Peanuts & Fruit", color: "#9333EA", tint: "rgba(147, 51, 234, 0.24)", light: "#FAE8FF" },
    hydration_desk:   { name: "Water, Sleep & Eyes",     color: "#0891B2", tint: "rgba(8, 145, 178, 0.24)",  light: "#E0FCFF" },
    workout_recovery: { name: "AM Workout & Warmup",     color: "#4F46E5", tint: "rgba(79, 70, 229, 0.26)",  light: "#E4E7FF" }
  },
  days: [
    {
      name: "Monday", short: "Mon", focus: "AM Push • Office", color: "#2563EB",
      tasks: [
        { time: "5:45 AM", short: "Water + Lungs", title: "Warm Lemon Pink-Salt Water + Ice Splash + 5m Nasal Lungs", fkey: "hydration_desk", xp: 10 },
        { time: "6:00 AM", short: "AM Push", title: "AM WORKOUT (Push): Pike 3x10, Decline 4x15, Dips 3x15", fkey: "workout_recovery", xp: 25 },
        { time: "7:45 AM", short: "4 Eggs+BlackRice", title: "BREAKFAST: 4 Boiled Whole Eggs + Black Rice + 8 Almonds + 2 Walnuts + D3 (30g P)", fkey: "eggs_poultry", xp: 20 },
        { time: "8:15 AM", short: "Moringa+Pulses", title: "ABSORB COMBO: 100ml Warm Moringa+Curry Leaf + Beet/Carrot/Amla Juice+Pulp + Green Gram/Chana (22g P)", fkey: "juice_mix", xp: 20 },
        { time: "1:30 PM", short: "Office Lunch", title: "Packed Lunch: Sambar + Rice + Keerai/Beans + 150g Curd + 1 Tbsp Til + 120g Paneer/Chicken (36g P)", fkey: "milk_curd", xp: 20 },
        { time: "3:30 PM", short: "Desk Reset", title: "Office Desk: 20-20 Eyes + Chin Tucks + 1.5L Water", fkey: "hydration_desk", xp: 10 },
        { time: "4:30 PM", short: "Plain Milk", title: "OFFICE BONE DOSE: 250ml Boiled Plain Milk (Flask, Away from Iron) (10g P)", fkey: "milk_curd", xp: 15 },
        { time: "7:00 PM", short: "3-Seeds+Peanuts", title: "POST-OFFICE: Plain Flax + 3-Seed Powder (Flax/Pumpkin/Sunflower) + 35g Roasted Peanuts (16g P)", fkey: "seeds_nuts", xp: 15 },
        { time: "7:20 PM", short: "Warmup", title: "EVE WARMUP (10m): Dead Hang + Thoracic & Shoulder Rolls", fkey: "workout_recovery", xp: 15 },
        { time: "7:45 PM", short: "Dinner", title: "Lean Dinner: Sweet Potato / Rice + Broccoli (1/wk) + 2 Boiled Eggs + Garlic Ghee (26g P)", fkey: "crucifer_veg", xp: 15 },
        { time: "9:00 PM", short: "Night Soak/Pack", title: "Soak Green Gram, Chana & Black Rice + Pack Tomorrow's Lunch & Milk Flask", fkey: "hydration_desk", xp: 10 },
        { time: "9:30 PM", short: "Sleep Prep", title: "Sleep Prep: Plain Warm Water + 4m Scalp + 4m Vagus Breath (10 PM Sleep)", fkey: "hydration_desk", xp: 15 }
      ]
    },
    {
      name: "Tuesday", short: "Tue", focus: "AM Pull • Office", color: "#059669",
      tasks: [
        { time: "5:45 AM", short: "Water + Chia", title: "Warm Water + 1 Tbsp Chia + Ice Splash + 5m Nasal Lungs", fkey: "hydration_desk", xp: 10 },
        { time: "6:00 AM", short: "AM Pull", title: "AM WORKOUT (Pull): Pullups 4x8, Chins 3x8, Rows 4x12, Hang", fkey: "workout_recovery", xp: 25 },
        { time: "7:45 AM", short: "4 Eggs+BlackRice", title: "BREAKFAST: 4 Boiled Whole Eggs + Black Rice + 8 Almonds + 2 Walnuts + D3 (30g P)", fkey: "eggs_poultry", xp: 20 },
        { time: "8:15 AM", short: "Moringa+Pulses", title: "ABSORB COMBO: 100ml Warm Moringa+Curry Leaf + Beet/Carrot/Amla Juice+Pulp + Green Gram/Chana (22g P)", fkey: "juice_mix", xp: 20 },
        { time: "1:30 PM", short: "Office Lunch", title: "Packed Lunch: Sambar + Rice + Cabbage + 150g Curd + 1 Tbsp Til + 120g Paneer/Soya (36g P)", fkey: "milk_curd", xp: 20 },
        { time: "3:30 PM", short: "Desk Reset", title: "Office Desk: 20-20 Eyes + Chin Tucks + 1.5L Water", fkey: "hydration_desk", xp: 10 },
        { time: "4:30 PM", short: "Plain Milk", title: "OFFICE BONE DOSE: 250ml Boiled Plain Milk (Flask, Away from Iron) (10g P)", fkey: "milk_curd", xp: 15 },
        { time: "7:00 PM", short: "3-Seeds+Peanuts", title: "POST-OFFICE: Plain Flax + 3-Seed Powder (Flax/Pumpkin/Sunflower) + 35g Roasted Peanuts (16g P)", fkey: "seeds_nuts", xp: 15 },
        { time: "7:20 PM", short: "Warmup", title: "EVE WARMUP (10m): Cat-Cow + Hip Flexor & Neck Stretches", fkey: "workout_recovery", xp: 15 },
        { time: "7:45 PM", short: "Dinner", title: "Lean Dinner: Cabbage Stir-Fry + Potato/Rice + 2 Boiled Eggs + Dal (26g P)", fkey: "crucifer_veg", xp: 15 },
        { time: "9:00 PM", short: "Night Soak/Pack", title: "Soak Green Gram, Chana & Black Rice + Pack Tomorrow's Lunch & Milk Flask", fkey: "hydration_desk", xp: 10 },
        { time: "9:30 PM", short: "Sleep Prep", title: "Sleep Prep: Plain Warm Water + 4m Scalp + 4m Vagus Breath (10 PM Sleep)", fkey: "hydration_desk", xp: 15 }
      ]
    },
    {
      name: "Wednesday", short: "Wed", focus: "AM Handstand • Office", color: "#D97706",
      tasks: [
        { time: "5:45 AM", short: "Water + Lungs", title: "Warm Lemon Pink-Salt Water + Ice Splash + 5m Nasal Lungs", fkey: "hydration_desk", xp: 10 },
        { time: "6:00 AM", short: "AM HS/Core", title: "AM WORKOUT (HS/Core): Wall HS 4x40s, Taps 3x10, Hollow 4x35s", fkey: "workout_recovery", xp: 25 },
        { time: "7:45 AM", short: "4 Eggs+BlackRice", title: "BREAKFAST: 4 Boiled Whole Eggs + Black Rice + 8 Almonds + 2 Walnuts + D3 (30g P)", fkey: "eggs_poultry", xp: 20 },
        { time: "8:15 AM", short: "Moringa+Pulses", title: "ABSORB COMBO: 100ml Warm Moringa+Curry Leaf + Beet/Carrot/Amla Juice+Pulp + Green Gram/Chana (22g P)", fkey: "juice_mix", xp: 20 },
        { time: "1:30 PM", short: "Office Lunch", title: "Packed Lunch: Sambar + Rice + Beetroot/Beans + 150g Curd + 1 Tbsp Til + 120g Soya/Paneer (36g P)", fkey: "milk_curd", xp: 20 },
        { time: "3:30 PM", short: "Desk Reset", title: "Office Desk: 20-20 Eyes + Chin Tucks + 1.5L Water", fkey: "hydration_desk", xp: 10 },
        { time: "4:30 PM", short: "Plain Milk", title: "OFFICE BONE DOSE: 250ml Boiled Plain Milk (Flask, Away from Iron) (10g P)", fkey: "milk_curd", xp: 15 },
        { time: "7:00 PM", short: "3-Seeds+Peanuts", title: "POST-OFFICE: Plain Flax + 3-Seed Powder (Flax/Pumpkin/Sunflower) + 35g Roasted Peanuts (16g P)", fkey: "seeds_nuts", xp: 15 },
        { time: "7:20 PM", short: "Warmup", title: "EVE WARMUP (10m): Wrist Rolls + Dead Hang + Deep Squat Hold", fkey: "workout_recovery", xp: 15 },
        { time: "7:45 PM", short: "Dinner", title: "Lean Dinner: Sweet Potato Rice + Dal Khichdi + 2 Boiled Eggs + Garlic Ghee (26g P)", fkey: "crucifer_veg", xp: 15 },
        { time: "9:00 PM", short: "Night Soak/Pack", title: "Soak Green Gram, Chana & Black Rice + Pack Tomorrow's Lunch & Milk Flask", fkey: "hydration_desk", xp: 10 },
        { time: "9:30 PM", short: "Sleep Prep", title: "Sleep Prep: Plain Warm Water + 70% Dark Choc + 4m Scalp + 4m Vagus Breath", fkey: "hydration_desk", xp: 15 }
      ]
    },
    {
      name: "Thursday", short: "Thu", focus: "AM Legs • Office", color: "#7C3AED",
      tasks: [
        { time: "5:45 AM", short: "Water + Lungs", title: "Warm Lemon Pink-Salt Water + Ice Splash + 5m Nasal Lungs", fkey: "hydration_desk", xp: 10 },
        { time: "6:00 AM", short: "AM Legs", title: "AM WORKOUT (Legs): Split Squats 4x12, Paused 4x15, Calves 4x20", fkey: "workout_recovery", xp: 25 },
        { time: "7:45 AM", short: "4 Eggs+BlackRice", title: "BREAKFAST: 4 Boiled Whole Eggs + Black Rice + 8 Almonds + 2 Walnuts + D3 (30g P)", fkey: "eggs_poultry", xp: 20 },
        { time: "8:15 AM", short: "Moringa+Pulses", title: "ABSORB COMBO: 100ml Warm Moringa+Curry Leaf + Beet/Carrot/Amla Juice+Pulp + Green Gram/Chana (22g P)", fkey: "juice_mix", xp: 20 },
        { time: "1:30 PM", short: "Office Lunch", title: "Packed Lunch: Rajma/Sambar + Rice + Keerai + 150g Curd + 1 Tbsp Til + 120g Paneer/Chicken (36g P)", fkey: "milk_curd", xp: 20 },
        { time: "3:30 PM", short: "Desk Reset", title: "Office Desk: 20-20 Eyes + Chin Tucks + 1.5L Water", fkey: "hydration_desk", xp: 10 },
        { time: "4:30 PM", short: "Plain Milk", title: "OFFICE BONE DOSE: 250ml Boiled Plain Milk (Flask, Away from Iron) (10g P)", fkey: "milk_curd", xp: 15 },
        { time: "7:00 PM", short: "3-Seeds+Peanuts", title: "POST-OFFICE: Plain Flax + 3-Seed Powder (Flax/Pumpkin/Sunflower) + 35g Roasted Peanuts (16g P)", fkey: "seeds_nuts", xp: 15 },
        { time: "7:20 PM", short: "Warmup", title: "EVE WARMUP (10m): Quad/Couch Stretch + Gentle Calf Release", fkey: "workout_recovery", xp: 15 },
        { time: "7:45 PM", short: "Dinner", title: "Lean Dinner: Cabbage Stir-Fry (2/wk) + Sweet Potato / Rice + 2 Boiled Eggs + Beans (26g P)", fkey: "crucifer_veg", xp: 15 },
        { time: "9:00 PM", short: "Night Soak/Pack", title: "Soak Green Gram, Chana & Black Rice + Pack Tomorrow's Lunch & Milk Flask", fkey: "hydration_desk", xp: 10 },
        { time: "9:30 PM", short: "Sleep Prep", title: "Sleep Prep: Plain Warm Water + 4m Scalp + 4m Vagus Breath (10 PM Sleep)", fkey: "hydration_desk", xp: 15 }
      ]
    },
    {
      name: "Friday", short: "Fri", focus: "AM Circuit • Office", color: "#E11D48",
      tasks: [
        { time: "5:45 AM", short: "Water + Lungs", title: "Warm Pink-Salt Water + Ice Splash + 5m Nasal Lungs", fkey: "hydration_desk", xp: 10 },
        { time: "6:00 AM", short: "AM Circuit", title: "AM WORKOUT (Circuit 4 Rds): 10 Pull, 15 Push, 15 JumpSq, 30s HS", fkey: "workout_recovery", xp: 25 },
        { time: "7:45 AM", short: "4 Eggs+BlackRice", title: "BREAKFAST: 4 Boiled Whole Eggs + Black Rice + 8 Almonds + 2 Walnuts + D3 (30g P)", fkey: "eggs_poultry", xp: 20 },
        { time: "8:15 AM", short: "Moringa+Pulses", title: "ABSORB COMBO: 100ml Warm Moringa+Curry Leaf + Beet/Carrot/Amla Juice+Pulp + Green Gram/Chana (22g P)", fkey: "juice_mix", xp: 20 },
        { time: "1:30 PM", short: "Office Lunch", title: "Packed Lunch: Sambar + Rice + Keerai/Cabbage + 150g Curd + 1 Tbsp Til + 120g Paneer/Soya (36g P)", fkey: "milk_curd", xp: 20 },
        { time: "3:30 PM", short: "Desk Reset", title: "Office Desk: 20-20 Eyes + Chin Tucks + 1.5L Water", fkey: "hydration_desk", xp: 10 },
        { time: "4:30 PM", short: "Plain Milk", title: "OFFICE BONE DOSE: 250ml Boiled Plain Milk (Flask, Away from Iron) (10g P)", fkey: "milk_curd", xp: 15 },
        { time: "7:00 PM", short: "3-Seeds+Peanuts", title: "POST-OFFICE: Plain Flax + 3-Seed Powder (Flax/Pumpkin/Sunflower) + 35g Roasted Peanuts (16g P)", fkey: "seeds_nuts", xp: 15 },
        { time: "7:20 PM", short: "Warmup", title: "EVE WARMUP (10m): Spinal Decompress + Shoulder Mobility", fkey: "workout_recovery", xp: 15 },
        { time: "7:45 PM", short: "Dinner", title: "Lean Dinner: Potato Rice + Garlic Cauliflower/Beans + 2 Boiled Eggs + Curd (26g P)", fkey: "crucifer_veg", xp: 15 },
        { time: "9:00 PM", short: "Night Soak/Pack", title: "Soak Green Gram, Chana & Black Rice + Pack Tomorrow's Milk/Food", fkey: "hydration_desk", xp: 10 },
        { time: "9:30 PM", short: "Sleep Prep", title: "Sleep Prep: Plain Warm Water + 70% Dark Choc + 4m Scalp + 4m Vagus Breath", fkey: "hydration_desk", xp: 15 }
      ]
    },
    {
      name: "Saturday", short: "Sat", focus: "AM Mobility • Liver", color: "#0D9488",
      tasks: [
        { time: "5:45 AM", short: "Weight Log", title: "Warm Water + Lemon + Empty-Stomach Morning Weight Log", fkey: "hydration_desk", xp: 10 },
        { time: "6:00 AM", short: "AM Mobility", title: "AM WORKOUT (Mobility): Chin Tucks 3x15, Cat-Cow 5m, Pigeon 2m", fkey: "workout_recovery", xp: 25 },
        { time: "7:45 AM", short: "4 Eggs+BlackRice", title: "BREAKFAST: 4 Boiled Whole Eggs + Black Rice + 8 Almonds + 2 Walnuts + D3 (30g P)", fkey: "eggs_poultry", xp: 20 },
        { time: "8:15 AM", short: "Moringa+Pulses", title: "ABSORB COMBO: 100ml Warm Moringa+Curry Leaf + Beet/Carrot/Amla Juice+Pulp + Green Gram/Chana (22g P)", fkey: "juice_mix", xp: 20 },
        { time: "1:30 PM", short: "Home Lunch", title: "Home Lunch: Sambar + Rice + Keerai/Beans + 150g Curd + 1 Tbsp Til + 120g Paneer/Soya (36g P)", fkey: "milk_curd", xp: 20 },
        { time: "3:30 PM", short: "Eye Reset", title: "Eye Reset: 3m Warm Eye Palming + 20ft Vision Sprints + 1.5L Water", fkey: "hydration_desk", xp: 10 },
        { time: "4:30 PM", short: "Plain Milk", title: "BONE DOSE: 250ml Boiled Plain Milk (Away from Iron Meals) (10g P)", fkey: "milk_curd", xp: 15 },
        { time: "7:00 PM", short: "3-Seeds+Peanuts", title: "EVENING SEEDS: Plain Flax + 3-Seed Powder (Flax/Pumpkin/Sunflower) + 35g Roasted Peanuts (16g P)", fkey: "seeds_nuts", xp: 15 },
        { time: "7:20 PM", short: "Warmup", title: "EVE WARMUP (10m): Easy Stretching + Joint Rotation Flow", fkey: "workout_recovery", xp: 15 },
        { time: "7:45 PM", short: "Dinner", title: "Lean Dinner: Veg Dal Khichdi (Cabbage/Garlic) + Sweet Potato + 2 Boiled Eggs (26g P)", fkey: "crucifer_veg", xp: 15 },
        { time: "9:00 PM", short: "Night Soak", title: "Soak Green Gram, Chana & Black Rice for Sunday Morning", fkey: "hydration_desk", xp: 10 },
        { time: "9:30 PM", short: "Scalp/Sleep", title: "Sleep Prep: Warm Oil 4m Scalp Massage + 4m Vagus Breath (10 PM Sleep)", fkey: "hydration_desk", xp: 15 }
      ]
    },
    {
      name: "Sunday", short: "Sun", focus: "Sunlight • Reset", color: "#EA580C",
      tasks: [
        { time: "6:15 AM", short: "Sun Walk", title: "Warm Water + 25m Bare-Skin Morning Sunlight Walk (Bone D3 + Nerves)", fkey: "hydration_desk", xp: 15 },
        { time: "6:45 AM", short: "Rest Breath", title: "REST DAY: Light Morning Joint Rotations + Deep Rib Breathing", fkey: "workout_recovery", xp: 15 },
        { time: "7:45 AM", short: "4 Eggs+BlackRice", title: "BREAKFAST: 4 Boiled Whole Eggs + Black Rice + 8 Almonds + 2 Walnuts (30g P)", fkey: "eggs_poultry", xp: 20 },
        { time: "8:15 AM", short: "Moringa+Pulses", title: "ABSORB COMBO: 100ml Warm Moringa+Curry Leaf + Beet/Carrot/Amla Juice+Pulp + Green Gram/Chana (22g P)", fkey: "juice_mix", xp: 20 },
        { time: "1:30 PM", short: "Sun Loop Feast", title: "SUNDAY LOOP: Wk 1 Raw Fish | Wk 2 Chicken | Wk 3 Washed Dry Fish | Wk 4 Chicken + Rice + Curd (36g P)", fkey: "dryfish_liver", xp: 20 },
        { time: "3:30 PM", short: "Batch Roast", title: "Sunday Batch: Roast & Grind Flax+Pumpkin+Sunflower + Roast Peanuts Separately", fkey: "hydration_desk", xp: 15 },
        { time: "4:30 PM", short: "Plain Milk", title: "BONE DOSE: 250ml Boiled Plain Milk (Away from Iron Meals) (10g P)", fkey: "milk_curd", xp: 15 },
        { time: "7:00 PM", short: "3-Seeds+Peanuts", title: "EVENING SEEDS: Plain Flax + 3-Seed Powder (Flax/Pumpkin/Sunflower) + 35g Roasted Peanuts (16g P)", fkey: "seeds_nuts", xp: 15 },
        { time: "7:20 PM", short: "Sunset Walk", title: "EVE WARMUP (15m): Relaxing Sunset Walk + Neck Release", fkey: "workout_recovery", xp: 15 },
        { time: "7:45 PM", short: "Soup Dinner", title: "Lean Dinner: Cabbage, Carrot, Garlic Veg Soup + 2 Boiled Eggs + Sweet Potato (26g P)", fkey: "crucifer_veg", xp: 15 },
        { time: "9:00 PM", short: "Night Soak/Pack", title: "Soak Green Gram, Chana & Black Rice + Pack Mon Office Lunch & Milk Flask", fkey: "hydration_desk", xp: 10 },
        { time: "9:30 PM", short: "Sleep Prep", title: "Sleep Prep: Plain Warm Water + 4m Scalp + 4m Vagus Breath (10 PM Sleep)", fkey: "hydration_desk", xp: 15 }
      ]
    }
  ],
  vitamins: [
    { name: "Vitamin A", rda: "900 mcg", slots: [3, 4, 6], rule: "8:15 AM Juice+Pulp w/ Egg fat" },
    { name: "Vitamin C", rda: "90 mg", slots: [4, 10], rule: "8:15 AM Amla/Guava (Away Milk)" },
    { name: "Vitamin D3", rda: "600–4000 IU", slots: [1, 3], rule: "8:00 AM w/ Egg Yolk fats" },
    { name: "Vitamin E", rda: "15 mg", slots: [2, 3, 8], rule: "6:50 AM 3-Seed Milk + 5:15 Peanuts" },
    { name: "Vitamin K", rda: "120 mcg", slots: [6, 10], rule: "1:50 PM Moringa right after Ghee" },
    { name: "Vit B1 Thiamine", rda: "1.2 mg", slots: [3, 4, 8], rule: "8:00–8:15 AM Breakfast + Pulses" },
    { name: "Vit B2 Riboflavin", rda: "1.3 mg", slots: [2, 3, 5, 6], rule: "Milk 6:50 AM + Eggs 8 + Moringa 1:50" },
    { name: "Vit B3 Niacin", rda: "16 mg", slots: [5, 8, 10], rule: "Lunch Chicken + 5:15 PM Peanuts" },
    { name: "Vit B5 Pantothenic", rda: "5 mg", slots: [3, 4, 8], rule: "Whole Eggs every morning @ 8:00" },
    { name: "Vit B6 Pyridoxine", rda: "1.3 mg", slots: [4, 5, 6, 8], rule: "8:15 AM Pulses + 1:50 PM Moringa" },
    { name: "Vit B7 Biotin", rda: "30 mcg", slots: [3, 8], rule: "3 Whole Eggs (79%) + Peanuts" },
    { name: "Vit B9 Folate", rda: "400 mcg", slots: [4], rule: "8:15 AM Pulses + Beet/Amla Pulp" },
    { name: "Vit B12 Cobalamin", rda: "2.4 mcg", slots: [2, 3, 5, 10], rule: "AM Milk + Eggs + Lunch Curd + Dry Fish" }
  ],
  minerals: [
    { name: "Iron", rda: "9 mg", slots: [4, 10], rule: "8:15 AM w/ Lemon (70m after Milk)" },
    { name: "Zinc", rda: "11–14 mg", slots: [2, 3, 4], rule: "6:50 AM 3-Seeds + 8:15 AM Pulses" },
    { name: "Calcium", rda: "1,000 mg+", slots: [2, 5, 10], rule: "6:50 AM Milk + 1:30 PM Lunch" },
    { name: "Magnesium", rda: "400–600 mg", slots: [2, 8], rule: "6:50 AM 3-Seed Milk + 5:15 Peanuts" },
    { name: "Selenium", rda: "55 mcg", slots: [2, 3, 10], rule: "6:50 AM 3-Seed Milk + Eggs AM" },
    { name: "Potassium", rda: "4,000 mg", slots: [4, 8], rule: "8:15 AM Pulp/Pulses + 5:15 PM Fruit" },
    { name: "Chromium", rda: "35 mcg", slots: [5, 8, 10], rule: "Wheat + Apple w/ Skin + Garlic/Beans" },
    { name: "Iodine & Salt", rda: "150 mcg", slots: [0, 10], rule: "5:45 AM Pink Salt + Washed Dry Fish" }
  ],
  systems: [
    { name: "1. Brain & Cognitive Focus", color: "#6366F1", vitIdx: [5, 12], rule: "6:50 AM Ground Flax Milk + 8 AM Eggs" },
    { name: "2. Nerves & Vagus Reset", color: "#A855F7", vitIdx: [12], minIdx: [3], rule: "Eggs/Milk/Dry Fish + 9:30 PM Vagus Breath" },
    { name: "3. Eyes & Visual System", color: "#06B6D4", vitIdx: [0], rule: "8:15 AM Juice+Pulp + 1:50 PM Moringa + 20-20-20" },
    { name: "4. Muscles & Skeleton", color: "#EF4444", slots: [1, 2, 3, 5, 9], rule: "125g Protein Goal + Ragi/Milk + AM Workout" },
    { name: "5. Heart & Blood Flow", color: "#EC4899", vitIdx: [11], minIdx: [0], rule: "Beet Nitrates + Amla + Pulses + Peanuts" },
    { name: "6. Lungs & Cellular Energy", color: "#3B82F6", vitIdx: [6, 7], minIdx: [0], rule: "5:45 AM Nasal Breathing + 8:15 Pulses" },
    { name: "7. Immunity & Lymph Flow", color: "#10B981", vitIdx: [1], minIdx: [1, 4], rule: "Amla/Guava + 6:00 AM Workout + 3.5L Water" },
    { name: "8. Kidneys & Electrolytes", color: "#1D4ED8", minIdx: [5, 7], rule: "Lemon Citrate + Beet Pulp K+ + 3.5L Water" },
    { name: "9. Gut & Liver Detox", color: "#16A34A", slots: [4, 5, 10], rule: "Whole Juice Pulp eaten AM + Light 7:45 Dinner" },
    { name: "10. Endocrine & Hormones", color: "#F59E0B", minIdx: [1, 6], rule: "6:50 Pumpkin Seed Milk + 8 AM Egg Yolks" },
    { name: "11. Skin Barrier & Collagen", color: "#D946EF", vitIdx: [1, 3], rule: "Amla+Carrot Juice/Pulp + Sunflower Milk" },
    { name: "12. Hair Follicles & Scalp", color: "#EA580C", vitIdx: [10], minIdx: [0, 4], rule: "8 AM 3 Eggs + 6:50 3-Seed Milk + 4m Scalp" }
  ],
  buyingItems: [
    { fkey: "eggs_poultry", group: "Eggs & Poultry", items: "42 Whole Eggs + 1.3 kg Chicken Breast/Thigh + 250g Paneer", role: "140g/d Lean Protein, Biotin B7, B12, Se", rule: "4 eggs @ 8:00 AM + 180g chicken/paneer @ 1:30 PM to hit 70kg lean mass." },
    { fkey: "dryfish_liver", group: "Fish & Dry Fish", items: "500g Fresh Raw Fish (Wk 1) + 150g Dry Fish (Wk 3, 1x/mo)", role: "Omega-3 DHA/EPA (Nerves), Vit B12, Bone Ca", rule: "Wk 1: Fresh Raw Fish • Wk 2 & 4: Chicken • Wk 3: Washed Dry Fish (1x/mo)." },
    { fkey: "milk_curd", group: "Milk & Curd", items: "2.0 L Fresh Milk (6:50 AM w/ 3-Seed) + 1.2 kg Curd", role: "Calcium (400mg), Probiotics, B2 & B12", rule: "Keep morning milk at 6:50 AM (~70m BEFORE 8:15 AM Amla/Iron)." },
    { fkey: "juice_mix", group: "Juice Mix + Pulp", items: "1 kg Red Beetroot + 1 kg Carrots + 7 Fresh Amla", role: "Vit A (844mcg), Amla C, Nitrates, Fiber Pulp", rule: "Blend 250ml @ 8:15 AM after eggs AND eat ALL pulp as food." },
    { fkey: "moringa_greens", group: "Moringa Hot Water", items: "Drumstick (Moringa) Powder + Palak / Methi / Mint", role: "Vit K (399%), Vit A (162%), B6 & B2", rule: "Stir 1 tsp powder in hot water @ 1:50 PM (drink + eat powder)." },
    { fkey: "crucifer_veg", group: "Crucifer & Veg", items: "Cabbage, Cauliflower, Green Beans, Garlic, Potato", role: "Chromium (Cr), Vit K (113mcg), Liver Detox", rule: "Garlic tadka + cabbage/beans for 7:45 PM light dinner." },
    { fkey: "vitc_fruits", group: "Vit C Fruits", items: "7 Guava, 4 Mosambi, 12 Lemons (+7 Amla in AM Juice)", role: "Vit C (Guava 218mg / Amla 101mg), Citrate", rule: "ALWAYS eat raw—Amla & Guava/Lemon @ 8:15 AM (away from milk)." },
    { fkey: "daily_pulses", group: "Morning Pulses", items: "Green Gram + Chickpeas (Daily Overnight Soak) + Rajma", role: "Plant Iron (~6mg), Folate B9, Zinc, Protein", rule: "Soak overnight + rinse + eat @ 8:15 AM (before 9 AM office)." },
    { fkey: "seeds_nuts", group: "Roasted 3-Seed Mix", items: "Pumpkin, Sunflower & Flax Seeds (Mix & Grind) + Almonds", role: "Omega-3, Mg, Vit E, Selenium, Zinc", rule: "Roast Pumpkin+Sunflower+Flax -> grind -> stir in 6:50 AM Milk." },
    { fkey: "fruits_pantry", group: "Roast Peanuts & More", items: "500g Raw Peanuts (Roast Sep.), 12 Bananas, Apples, Ragi", role: "Vit B3 Niacin, Potassium (4g), Chromium", rule: "Roast Peanuts SEPARATELY (do NOT mix in seeds) -> eat @ 5:15 PM." }
  ],
  prepRules: [
    { when: "Every Night (9:00 PM)", what: "Soak 1/2 cup Green Gram + 1/2 cup Chickpeas for 8:15 AM morning + pack 1:30 PM office lunch & 5:15 PM peanuts." },
    { when: "Sunday Batch Roasting", what: "Dry roast Pumpkin + Sunflower + Flax seeds at the same time -> grind into jar powder. Roast Peanuts SEPARATELY." },
    { when: "5:45 AM – 8:25 AM Home", what: "Lemon Water (5:45) -> Workout (6:00) -> Milk+3-Seeds (6:50) -> 3 Eggs + Pulses + Beet/Carrot/Amla Juice+Pulp (8:00–8:15)." },
    { when: "9:00 AM – 1:50 PM Office", what: "9:00 AM Work (NO 10:30 AM food!) -> 1:30 PM Power Lunch (Curd/Ghee) -> 1:50 PM 1 Tsp Moringa in Hot Water (No Tea)." },
    { when: "5:15 PM – 10:00 PM Night", what: "5:15 PM 35g Roasted Peanuts + Fruit -> 7:15 PM Warmup -> 7:45 PM Light Dinner -> 9:30 PM Plain Water + Scalp/Vagus -> 10 PM." }
  ],
  workouts: [
    { split: "AM Mon • Push", goal: 10, sets: "3 x 8–10", name: "Pike Push-ups", cue: "Shoulders forward over hands" },
    { split: "AM Mon • Push", goal: 15, sets: "4 x 12–15", name: "Decline Push-ups", cue: "Feet on chair, slow 2s down" },
    { split: "AM Mon • Push", goal: 15, sets: "3 x 12–15", name: "Chair / Bed Dips", cue: "Full 90 deg tricep depth" },
    { split: "AM Tue • Pull", goal: 10, sets: "4 x 6–10", name: "Wide-Grip Pull-ups", cue: "Chest to bar, strict no-swing" },
    { split: "AM Tue • Pull", goal: 12, sets: "4 x 10–12", name: "Inverted Table Rows", cue: "Rigid plank under table" },
    { split: "AM Tue • Pull", goal: 60, sets: "3 x 45–60s", name: "Dead Hang (sec)", cue: "Spine & nerve decompression" },
    { split: "AM Wed • HS", goal: 45, sets: "4 x 30–45s", name: "Wall Handstand (sec)", cue: "Push tall through shoulders" },
    { split: "AM Wed • Core", goal: 40, sets: "4 x 30–40s", name: "Hollow Body Hold (sec)", cue: "Lower back glued to floor" },
    { split: "AM Thu • Legs", goal: 12, sets: "4 x 10–12", name: "Bulgarian Split Squats", cue: "Deep stretch per side" },
    { split: "AM Thu • Legs", goal: 20, sets: "4 x 20/leg", name: "Single-Leg Calf Raise", cue: "3-sec negative on stair edge" },
    { split: "AM Fri • Circuit", goal: 4, sets: "4 Rounds", name: "Full Body Calisthenics", cue: "10 Pull, 15 Push, 15 JumpSq" },
    { split: "PM Daily 7:15", goal: 10, sets: "Daily 10m", name: "Evening Warmup & Decompress", cue: "Chin tucks, Cat-Cow, Hip open" }
  ],
  initialBooks: [
    { id: "b1", title: "Atomic Habits", author: "James Clear", page: 214, total: 320, color: "#1d4ed8", accent: "#f59e0b", note: "You do not rise to the level of your goals. You fall to the level of your systems." },
    { id: "b2", title: "Why We Sleep", author: "Matthew Walker", page: 148, total: 368, color: "#d97706", accent: "#fef3c7", note: "10 PM – 6 AM consistent rhythm anchors GH & cognitive recovery." }
  ],
  shelfSpines: [
    { title: "Deep Work", color: "#991b1b", h: 78 },
    { title: "Breath", color: "#0369a1", h: 86 },
    { title: "Outlive", color: "#15803d", h: 92 },
    { title: "The Creative Act", color: "#d97706", h: 80 },
    { title: "Meditations", color: "#4338ca", h: 74 },
    { title: "Four Thousand Weeks", color: "#be185d", h: 88 },
    { title: "Dopamine Nation", color: "#0f766e", h: 82 },
    { title: "Flow", color: "#7c2d12", h: 76 },
    { title: "Spark", color: "#6d28d9", h: 84 },
    { title: "Endure", color: "#334155", h: 79 }
  ],
  initialTasks: [
    { id: "t1", text: "Soak 1/2 cup Green Gram + Chickpeas at 9:00 PM", done: true },
    { id: "t2", text: "Batch roast & grind Pumpkin + Sunflower + Flax seeds", done: true },
    { id: "t3", text: "Roast 500g Peanuts separately for 5:15 PM snack", done: false },
    { id: "t4", text: "Log Sunday AM empty-stomach weight in Profile", done: false }
  ],
  guideCards: [
    { title: "6:50 AM Milk + 3-Seed Powder (Not 9:30 PM)", body: "Milk casein + Pumpkin, Sunflower & Flax fats digest slowly (3–5h). Taking them upright at 6:50 AM fuels morning recovery with zero night bloating and leaves 70 mins before 8:15 AM Amla & Pulses." },
    { title: "8:15 AM Pulses + Beet/Carrot/Amla Juice & Pulp", body: "Since 9:00 AM–1:30 PM at the office has zero eating, Soaked Green Gram & Chickpeas + Juice + Consumed Pulp are completed pre-commute. Raw Amla Vit C triples plant Iron uptake, and pulp preserves gut fiber." },
    { title: "1:50 PM Moringa Powder in Hot Water", body: "Moringa carries 399% Vit K and 162% Vit A (both fat-soluble). Drinking 1 tsp in hot water right after Lunch Ghee fats maximizes absorption. Avoid tea/coffee within ±45 mins." },
    { title: "5:15 PM Roasted Peanuts (Separate)", body: "Keeping Roasted Peanuts separate from the 3-seed powder delivers Vitamin B3 (Niacin), Potassium, and clean evening calories without mixing flavors." },
    { title: "9:30 PM Light Sleep Routine", body: "Plain warm/chamomile water + 4m Scalp Massage + 4m Vagus breathing 2h after a light 7:45 PM dinner eliminates reflux and unlocks deep 10 PM–2 AM GH & Testosterone recovery." },
    { title: "Private GitHub Repo Sync", body: "Click the GitHub icon in the bottom-left sidebar to connect your private repo and Fine-Grained PAT. Every check, water tap, weight update, and sleep slider syncs directly to data.json." }
  ]
};

