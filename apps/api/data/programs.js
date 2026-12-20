// Коэффициенты — условная учебная оценка, а не индивидуальный расчёт.
export const programs = [
  {
    id: 1,
    title: 'Всё тело',
    exercises: [
      { id: 1, title: 'Приседания', repetitions: 12 },
      { id: 2, title: 'Отжимания', repetitions: 10 },
      { id: 3, title: 'Планка с касанием плеч', repetitions: 12 },
    ],
    level: 'beginner',
    description: 'Тренировка всего тела.',
    caloriesPerMinute: 5,
  },
  {
    id: 2,
    title: 'Сильный корпус',
    exercises: [
      { id: 1, title: 'Скручивания', repetitions: 15 },
      { id: 2, title: 'Велосипед', repetitions: 16 },
      { id: 3, title: 'Подъём ног', repetitions: 12 },
    ],
    level: 'intermediate',
    description: 'Тренировка мышц корпуса.',
    caloriesPerMinute: 6,
  },
  {
    id: 3,
    title: 'Утренняя разминка',
    exercises: [
      { id: 1, title: 'Повороты корпуса', repetitions: 10 },
      { id: 2, title: 'Шаги на месте', repetitions: 20 },
      { id: 3, title: 'Наклоны', repetitions: 10 },
    ],
    level: 'beginner',
    description: 'Лёгкая утренняя разминка.',
    caloriesPerMinute: 3,
  },
  {
    id: 4,
    title: 'Кардиотренировка',
    exercises: [
      { id: 1, title: 'Шаги на месте', repetitions: 20 },
      { id: 2, title: 'Выпады', repetitions: 12 },
      { id: 3, title: 'Прыжки на месте', repetitions: 20 },
    ],
    level: 'intermediate',
    description: 'Тренировка выносливости.',
    caloriesPerMinute: 8,
  },
  {
    id: 5,
    title: 'Растяжка',
    exercises: [
      { id: 1, title: 'Наклоны', repetitions: 10 },
      { id: 2, title: 'Выпады с растяжкой', repetitions: 10 },
      { id: 3, title: 'Повороты корпуса', repetitions: 10 },
    ],
    level: 'beginner',
    description: 'Упражнения на гибкость.',
    caloriesPerMinute: 3,
  },
  {
    id: 6,
    title: 'Силовая тренировка',
    exercises: [
      { id: 1, title: 'Приседания', repetitions: 15 },
      { id: 2, title: 'Отжимания', repetitions: 12 },
      { id: 3, title: 'Выпады', repetitions: 12 },
    ],
    level: 'intermediate',
    description: 'Тренировка силы.',
    caloriesPerMinute: 7,
  },
];
