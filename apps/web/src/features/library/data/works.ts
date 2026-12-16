import { demonstrationAuthors } from '../../community/data/authors'
import type { LibraryWork, PublicationChapter } from '../../../types/content'

function demoChapter(id: string, title: string, focus: string): PublicationChapter {
  return {
    id,
    title,
    content: [
      `${title} começa com uma pausa para observar o que está à nossa volta. Muitas vezes, reconhecemos ${focus} através de gestos discretos; basta permanecer atentos e aceitar que a caminhada também se faz de perguntas.`,
      `Ao reflectir sobre ${focus}, descobrimos gestos pequenos que antes passavam despercebidos. Uma palavra recebida a tempo, uma conversa honesta ou alguns minutos de silêncio podem abrir caminho a uma esperança mais serena e consciente.`,
      `A fé não elimina os dias difíceis, mas pode ajudar-nos a atravessá-los com cuidado e companhia. É no encontro com outras pessoas e na atenção ao que é essencial que encontramos força para dar o próximo passo.`,
      `Leva contigo esta reflexão sobre ${focus}. Não é necessário resolver tudo hoje: escolhe um gesto simples, oferece-lhe tempo e regressa a ele quando precisares de recordar que o crescimento também acontece devagar.`,
    ],
  }
}

export const libraryWorks: LibraryWork[] = [
  {
    id: 'luzes-no-caminho',
    title: 'Luzes no Caminho',
    author: demonstrationAuthors[0],
    category: 'Devocionais',
    description: 'Meditações breves sobre esperança, propósito e presença diária.',
    keywords: ['esperança', 'oração', 'presença', 'propósito'],
    featured: true,
    coverTheme: 'green',
    coverTitle: 'LUZES',
    coverSubtitle: 'no caminho',
    language: 'Português',
    publicationStatus: 'Publicado',
    publishedAt: '2026-12-10',
    volumes: [
      {
        id: 'luzes-volume-1',
        title: 'Volume 1',
        chapters: [
          demoChapter('luzes-capitulo-1', 'Quando nasce a manhã', 'os começos possíveis'),
          demoChapter('luzes-capitulo-2', 'A esperança no caminho', 'a esperança'),
          demoChapter('luzes-capitulo-3', 'Presença em cada dia', 'a atenção ao presente'),
        ],
      },
    ],
  },
  {
    id: 'caminhos-da-esperanca',
    title: 'Caminhos da Esperança',
    author: demonstrationAuthors[1],
    category: 'Testemunhos',
    description: 'Uma narrativa de fé construída através de provas e renovação.',
    keywords: ['testemunho', 'esperança', 'superação', 'renovação'],
    featured: true,
    coverTheme: 'blue',
    coverTitle: 'CAMINHOS',
    coverSubtitle: 'da esperança',
    language: 'Português',
    publicationStatus: 'Publicado',
    publishedAt: '2026-12-07',
    volumes: [
      {
        id: 'caminhos-volume-1',
        title: 'Volume 1',
        chapters: [
          demoChapter('caminhos-v1-capitulo-1', 'O início da jornada', 'a coragem de começar'),
          demoChapter('caminhos-v1-capitulo-2', 'A fé em tempo de prova', 'a confiança nos dias difíceis'),
          demoChapter('caminhos-v1-capitulo-3', 'Sinais de renovação', 'os sinais de mudança'),
        ],
      },
      {
        id: 'caminhos-volume-2',
        title: 'Volume 2',
        chapters: [
          demoChapter('caminhos-v2-capitulo-1', 'Aprender a recomeçar', 'a possibilidade de recomeçar'),
          demoChapter('caminhos-v2-capitulo-2', 'Uma esperança partilhada', 'a esperança que cresce em comunidade'),
        ],
      },
    ],
  },
  {
    id: 'a-palavra-em-nos',
    title: 'A Palavra em Nós',
    author: demonstrationAuthors[1],
    category: 'Estudos bíblicos',
    description: 'Reflexões profundas sobre viver a Palavra no contexto actual.',
    keywords: ['bíblia', 'estudo', 'palavra', 'vida'],
    featured: true,
    coverTheme: 'gold',
    coverTitle: 'A PALAVRA',
    coverSubtitle: 'em nós',
    language: 'Português',
    publishedAt: '2026-12-03',
    volumes: [
      {
        id: 'palavra-volume-1',
        title: 'Volume 1',
        chapters: [
          demoChapter('palavra-capitulo-1', 'Ler com atenção', 'a leitura atenta'),
          demoChapter('palavra-capitulo-2', 'A Palavra no quotidiano', 'a prática da Palavra'),
        ],
      },
    ],
  },
  {
    id: 'graca-nas-pequenas-coisas',
    title: 'Graça nas Pequenas Coisas',
    author: demonstrationAuthors[2],
    category: 'Poesia cristã',
    description: 'Versos sobre gratidão, silêncio e os sinais quotidianos da graça.',
    keywords: ['poesia', 'graça', 'gratidão', 'vida quotidiana'],
    featured: false,
    coverTheme: 'sage',
    coverTitle: 'GRAÇA',
    coverSubtitle: 'nas pequenas coisas',
    language: 'Português',
    publicationStatus: 'Em preparação',
    volumes: [
      {
        id: 'graca-volume-1',
        title: 'Volume 1',
        chapters: [
          demoChapter('graca-capitulo-1', 'Pequenos sinais', 'a gratidão pelas coisas simples'),
          demoChapter('graca-capitulo-2', 'O silêncio agradecido', 'o silêncio e a escuta'),
        ],
      },
    ],
  },
  {
    id: 'a-mesa-partilhada',
    title: 'A Mesa Partilhada',
    author: demonstrationAuthors[0],
    category: 'Histórias',
    description: 'Histórias curtas sobre acolhimento, pertença e vida comunitária.',
    keywords: ['comunidade', 'acolhimento', 'mesa', 'pertença'],
    featured: false,
    coverTheme: 'blue',
    coverTitle: 'A MESA',
    coverSubtitle: 'partilhada',
    language: 'Português',
    publicationStatus: 'Publicado',
    publishedAt: '2026-11-26',
    volumes: [
      {
        id: 'mesa-volume-1',
        title: 'Volume 1',
        chapters: [
          demoChapter('mesa-capitulo-1', 'Um lugar à mesa', 'a pertença'),
          demoChapter('mesa-capitulo-2', 'Acolher quem chega', 'a hospitalidade'),
          demoChapter('mesa-capitulo-3', 'Histórias que nos unem', 'as histórias partilhadas'),
        ],
      },
    ],
  },
  {
    id: 'quando-recomeca',
    title: 'Quando Recomeça',
    author: demonstrationAuthors[2],
    category: 'Reflexões e ensaios',
    description: 'Um ensaio sobre pausas, recomeços e confiança nos tempos de Deus.',
    keywords: ['recomeço', 'confiança', 'pausa', 'tempo'],
    featured: false,
    coverTheme: 'gold',
    coverTitle: 'QUANDO',
    coverSubtitle: 'recomeça',
    language: 'Português',
    publicationStatus: 'Publicado',
    publishedAt: '2026-11-22',
    volumes: [
      {
        id: 'recomeca-volume-1',
        title: 'Volume 1',
        chapters: [
          demoChapter('recomeca-capitulo-1', 'A pausa necessária', 'o descanso'),
          demoChapter('recomeca-capitulo-2', 'Confiar no tempo', 'a confiança e a paciência'),
        ],
      },
    ],
  },
  {
    id: 'firme-em-meio-a-tempestade',
    title: 'Firme em Meio à Tempestade',
    author: demonstrationAuthors[1],
    category: 'Testemunhos',
    description: 'Memórias de perseverança diante da perda e do inesperado.',
    keywords: ['perseverança', 'tempestade', 'fé', 'testemunho'],
    featured: false,
    coverTheme: 'green',
    coverTitle: 'FIRME',
    coverSubtitle: 'em meio à tempestade',
    language: 'Português',
    publicationStatus: 'Publicado',
    publishedAt: '2026-11-18',
    volumes: [
      {
        id: 'firme-volume-1',
        title: 'Volume 1',
        chapters: [
          demoChapter('firme-capitulo-1', 'Quando tudo muda', 'a adaptação à mudança'),
          demoChapter('firme-capitulo-2', 'A força para continuar', 'a perseverança'),
        ],
      },
    ],
  },
  {
    id: 'oracao-para-dias-comuns',
    title: 'Oração para Dias Comuns',
    author: demonstrationAuthors[0],
    category: 'Devocionais',
    description: 'Práticas simples de oração para o trabalho, a família e o descanso.',
    keywords: ['oração', 'devocional', 'família', 'trabalho'],
    featured: false,
    coverTheme: 'sage',
    coverTitle: 'ORAÇÃO',
    coverSubtitle: 'para dias comuns',
    language: 'Português',
    publicationStatus: 'Publicado',
    publishedAt: '2026-11-14',
    volumes: [
      {
        id: 'oracao-volume-1',
        title: 'Volume 1',
        chapters: [
          demoChapter('oracao-capitulo-1', 'Um começo tranquilo', 'a oração ao começar o dia'),
          demoChapter('oracao-capitulo-2', 'Orar no quotidiano', 'a oração nas tarefas comuns'),
          demoChapter('oracao-capitulo-3', 'Paz ao terminar o dia', 'o descanso ao fim do dia'),
        ],
      },
    ],
  },
]
