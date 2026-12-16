import { demonstrationAuthors } from '../../community/data/authors'
import type { Reflection, ReflectionCategory } from '../../../types/content'

export const reflectionCategories: ('Todas' | ReflectionCategory)[] = [
  'Todas',
  'Esperança',
  'Vida quotidiana',
  'Descanso',
  'Oração',
  'Comunidade',
  'Palavra',
]

export const reflections: Reflection[] = [
  {
    id: 'esperanca-distante',
    title: 'Quando a esperança parece distante',
    author: demonstrationAuthors[0],
    excerpt: 'Há momentos em que a fé não elimina o silêncio, mas nos ensina a ouvir com mais atenção.',
    publishedAt: '2026-12-12',
    category: 'Esperança',
    type: 'audio',
    duration: '3 min 20 s',
  },
  {
    id: 'pequenos-sinais-de-graca',
    title: 'Pequenos sinais de graça',
    author: demonstrationAuthors[1],
    excerpt: 'A presença de Deus também aparece nas tarefas simples e nas pessoas que encontramos.',
    publishedAt: '2026-12-09',
    category: 'Vida quotidiana',
    type: 'written',
    fullContent: [
      'Nem sempre reconhecemos de imediato aquilo que nos faz bem. Muitas vezes, a graça chega sem anúncio: numa conversa atenta, numa refeição partilhada ou numa ajuda oferecida sem esperar recompensa.',
      'Quando abrimos espaço para reparar nesses gestos, a rotina deixa de ser apenas uma sequência de tarefas. Torna-se um lugar onde podemos agradecer, cuidar de alguém e receber cuidado também.',
      'Hoje, procura um sinal pequeno de bondade à tua volta. Guarda-o na memória e, se puderes, leva essa mesma atenção a outra pessoa.',
    ],
  },
  {
    id: 'aprender-a-descansar',
    title: 'Aprender a descansar',
    author: demonstrationAuthors[2],
    excerpt: 'Descansar é confiar que o cuidado de Deus continua mesmo quando fazemos uma pausa.',
    publishedAt: '2026-12-05',
    category: 'Descanso',
    type: 'audio',
    duration: '2 min 45 s',
  },
  {
    id: 'oracao-que-escuta',
    title: 'A oração que também escuta',
    author: demonstrationAuthors[0],
    excerpt: 'A oração pode começar quando deixamos de procurar respostas imediatas e prestamos atenção.',
    publishedAt: '2026-12-02',
    category: 'Oração',
    type: 'written',
    fullContent: [
      'Há dias em que chegamos à oração com muitas palavras e poucas certezas. Podemos começar assim mesmo, sem organizar tudo, apresentando aquilo que pesa e aquilo que ainda não sabemos nomear.',
      'Depois, talvez seja tempo de ficar em silêncio. Escutar não significa receber uma resposta pronta; pode significar perceber melhor o que sentimos, recordar uma palavra que nos orienta ou reconhecer a presença de alguém disposto a caminhar connosco.',
      'Reserva alguns minutos para essa quietude. Não precisas de forçar uma conclusão: permanece atento e leva contigo o próximo passo possível.',
    ],
  },
  {
    id: 'caminhar-em-comunidade',
    title: 'Caminhar com quem sofre',
    author: demonstrationAuthors[1],
    excerpt: 'A companhia sincera não apaga a dor, mas pode ajudar alguém a não a atravessar sozinho.',
    publishedAt: '2026-11-28',
    category: 'Comunidade',
    type: 'written',
    fullContent: [
      'Quando alguém sofre, a vontade de encontrar a frase certa pode deixar-nos sem saber o que fazer. Nem sempre é preciso explicar, corrigir ou resolver. Às vezes, o primeiro gesto é escutar sem apressar a conversa.',
      'A presença respeitosa dá espaço à história do outro. Perguntar de que apoio precisa, cumprir o que prometemos e continuar por perto são formas concretas de cuidado.',
      'Que possamos ser uma comunidade que acompanha com humildade, reconhecendo que a esperança também se cultiva em gestos partilhados.',
    ],
  },
  {
    id: 'palavra-no-quotidiano',
    title: 'A Palavra no quotidiano',
    author: demonstrationAuthors[2],
    excerpt: 'Uma leitura breve pode acompanhar as escolhas simples que fazemos ao longo do dia.',
    publishedAt: '2026-11-24',
    category: 'Palavra',
    type: 'audio',
    duration: '4 min 10 s',
  },
]
