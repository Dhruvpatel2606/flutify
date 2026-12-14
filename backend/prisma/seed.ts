import 'dotenv/config';
import { PrismaClient, ExerciseCategory, Difficulty } from '@prisma/client';

const prisma = new PrismaClient();

const SEED_EXERCISES: Array<{
  title: string;
  category: ExerciseCategory;
  difficulty: Difficulty;
  description: string;
  tempo: number;
  notesSequence: string[];
}> = [
  {
    title: 'Middle Octave',
    category: 'BASIC_NOTES',
    difficulty: 'BEGINNER',
    description: 'Master steady breath and clean tone across the Madhya Saptak.',
    tempo: 60,
    notesSequence: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', "Sa'"],
  },
  {
    title: 'Lower Octave',
    category: 'BASIC_NOTES',
    difficulty: 'BEGINNER',
    description: 'Build warm, resonant low notes in the Mandra Saptak.',
    tempo: 60,
    notesSequence: ['.Pa', '.Dha', '.Ni', 'Sa', 'Re', 'Ga', 'Ma'],
  },
  {
    title: 'Upper Octave',
    category: 'BASIC_NOTES',
    difficulty: 'INTERMEDIATE',
    description: 'Develop crisp high-register control in the Taar Saptak.',
    tempo: 65,
    notesSequence: ["Sa'", "Re'", "Ga'", "Ma'", "Pa'", "Dha'", "Ni'", "Sa''"],
  },
  {
    title: 'Ascending (Aroha)',
    category: 'SARGAMS',
    difficulty: 'BEGINNER',
    description: 'Classic Aroha and Avaroha sargam cycle for smooth transitions.',
    tempo: 70,
    notesSequence: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', "Sa'", "Sa'", 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
  },
  {
    title: 'Descending (Avaroha)',
    category: 'SARGAMS',
    difficulty: 'BEGINNER',
    description: 'Descending sargam scale focusing on controlled air release.',
    tempo: 70,
    notesSequence: ["Sa'", 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
  },
  {
    title: 'Double Notes (Jod Swar)',
    category: 'SARGAMS',
    difficulty: 'BEGINNER',
    description: 'Repeated double-note sargam pattern for finger articulation.',
    tempo: 80,
    notesSequence: ['Sa', 'Sa', 'Re', 'Re', 'Ga', 'Ga', 'Ma', 'Ma', 'Pa', 'Pa', 'Dha', 'Dha', 'Ni', 'Ni', "Sa'", "Sa'"],
  },
  {
    title: 'Triple Notes (Tigun Swar)',
    category: 'SARGAMS',
    difficulty: 'INTERMEDIATE',
    description: 'Three-note sequential groupings for rhythmic fluency.',
    tempo: 85,
    notesSequence: ['Sa', 'Re', 'Ga', 'Re', 'Ga', 'Ma', 'Ga', 'Ma', 'Pa', 'Ma', 'Pa', 'Dha', 'Pa', 'Dha', 'Ni', 'Dha', 'Ni', "Sa'"],
  },
  {
    title: 'Beginner Alankars',
    category: 'ALANKARS',
    difficulty: 'INTERMEDIATE',
    description: 'Simple 3-note ornamental patterns to build finger dexterity.',
    tempo: 75,
    notesSequence: ['Sa', 'Re', 'Ga', 'Re', 'Ga', 'Ma', 'Ga', 'Ma', 'Pa', 'Ma', 'Pa', 'Dha', 'Pa', 'Dha', 'Ni', 'Dha', 'Ni', "Sa'"],
  },
  {
    title: 'Intermediate Patterns',
    category: 'ALANKARS',
    difficulty: 'INTERMEDIATE',
    description: '4-note ascending alankar patterns with wider leaps.',
    tempo: 90,
    notesSequence: ['Sa', 'Re', 'Ga', 'Ma', 'Re', 'Ga', 'Ma', 'Pa', 'Ga', 'Ma', 'Pa', 'Dha', 'Ma', 'Pa', 'Dha', 'Ni', 'Pa', 'Dha', 'Ni', "Sa'"],
  },
  {
    title: 'Advanced Sequences',
    category: 'ALANKARS',
    difficulty: 'ADVANCED',
    description: 'Fast-paced Palta running sequences across the octave.',
    tempo: 105,
    notesSequence: ['Sa', 'Ga', 'Re', 'Ga', 'Ma', 'Pa', 'Ma', 'Dha', 'Pa', 'Ni', 'Dha', "Sa'"],
  },
  {
    title: 'Expert Configurations',
    category: 'ALANKARS',
    difficulty: 'ADVANCED',
    description: 'Intricate Vakra finger dexterity patterns.',
    tempo: 115,
    notesSequence: ['Sa', 'Re', 'Ga', 'Sa', 'Re', 'Ga', 'Ma', 'Re', 'Ga', 'Ma', 'Pa', 'Ga', 'Ma', 'Pa', 'Dha', 'Ma', 'Pa', 'Dha', 'Ni', "Sa'"],
  },
  {
    title: 'Mastery',
    category: 'ALANKARS',
    difficulty: 'ADVANCED',
    description: 'Virtuoso Aroha-Avaroha speed drills.',
    tempo: 125,
    notesSequence: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', "Sa'", "Sa'", 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
  },
];

async function main() {
  let created = 0;

  for (const item of SEED_EXERCISES) {
    const existing = await prisma.exercise.findFirst({
      where: { title: item.title },
      select: { id: true },
    });

    if (!existing) {
      await prisma.exercise.create({
        data: {
          title: item.title,
          category: item.category,
          difficulty: item.difficulty,
          description: item.description,
          tempo: item.tempo,
          notesSequence: item.notesSequence,
        },
      });
      created += 1;
    }
  }

  const total = await prisma.exercise.count();
  // eslint-disable-next-line no-console
  console.log(`✅ Seed complete: ${created} created, ${total} total exercises in DB.`);
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
