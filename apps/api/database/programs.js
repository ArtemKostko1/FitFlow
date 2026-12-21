export function createProgramCatalog(db) {
  const fields = 'id, title, level, description, calories_per_minute AS caloriesPerMinute';
  const list = db.prepare(`SELECT ${fields} FROM programs ORDER BY id`);
  const byLevel = db.prepare(`SELECT ${fields} FROM programs WHERE level = ? ORDER BY id`);
  const byId = db.prepare(`SELECT ${fields} FROM programs WHERE id = ?`);
  const exercises = db.prepare(
    'SELECT exercise_id AS id, title, repetitions FROM program_exercises WHERE program_id = ? ORDER BY position',
  );
  const withExercises = (program) => ({ ...program, exercises: exercises.all(program.id) });

  return {
    list(level) {
      return (level === undefined ? list.all() : byLevel.all(level)).map(withExercises);
    },
    get(id) {
      const program = byId.get(id);
      return program && withExercises(program);
    },
  };
}
