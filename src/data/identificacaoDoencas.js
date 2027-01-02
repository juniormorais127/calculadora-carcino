// Como identificar cada doença: onde olhar no camarão (modelo 3D), fatores que
// favorecem, confirmação em laboratório e o que pode ser confundido.
// As chaves seguem os ids de DOENCAS_CAMARAO. `parte` indica o ponto do modelo 3D.
export const IDENTIFICACAO_DOENCAS = {
  wssv: {
    sinais: [
      { parte: "carapaca", titulo: "Pontos brancos na carapaça", como: "Retire a carapaça da cabeça e olhe pelo lado de dentro, contra a luz: pontos redondos de 0,5 a 2 mm que não saem ao raspar de leve." },
      { parte: "abdomen", titulo: "Corpo avermelhado", como: "Compare vários animais da bandeja: tom rosado ou vermelho espalhado pelo corpo." },
      { parte: "intestino", titulo: "Intestino vazio", como: "Olhe o dorso contra a luz: sem a linha escura de alimento." }
    ],
    fatores: ["Água abaixo de 27 °C ou queda brusca de temperatura", "Variação rápida de salinidade", "Entrada de caranguejos, camarões silvestres e aves", "Pós-larvas sem laudo de PCR"],
    confirmacao: "PCR ou qPCR para WSSV (brânquias ou pleópodes). Na histologia, núcleos aumentados com inclusões no epitélio.",
    naoConfundir: "Manchas brancas também aparecem por bactérias ou por pH e alcalinidade altos. A mancha sozinha não fecha o diagnóstico."
  },
  imnv: {
    sinais: [
      { parte: "abdomen", titulo: "Músculo branco leitoso", como: "Segure o camarão contra a luz: o músculo sadio é translúcido; o doente fica opaco, em geral começando pelos últimos segmentos." },
      { parte: "cauda", titulo: "Cauda avermelhada", como: "Nos casos avançados, o fim do abdômen e os urópodes ficam com cor de camarão cozido." }
    ],
    fatores: ["Tarrafeada, biometria ou outro manejo brusco", "Oxigênio baixo, sobretudo de madrugada", "Variação de temperatura ou salinidade", "Densidade alta sem aeração"],
    confirmacao: "RT-PCR para IMNV. Na histologia, necrose do músculo e alterações no órgão linfoide.",
    naoConfundir: "Estresse e cãibra também deixam o músculo branco, mas isso costuma regredir em pouco tempo. Microsporídios e o vírus da cauda branca dão aspecto parecido."
  },
  ahpnd: {
    sinais: [
      { parte: "hepatopancreas", titulo: "Hepatopâncreas pálido e pequeno", como: "Abra a cabeça: o órgão sadio é escuro (marrom) e cheio; o doente fica claro, murcho e difícil de esmagar entre os dedos." },
      { parte: "intestino", titulo: "Intestino vazio", como: "Olhe o dorso contra a luz: linha do intestino ausente ou interrompida." },
      { parte: "carapaca", titulo: "Casca mole", como: "Aperte de leve a carapaça: ela cede e está flácida." }
    ],
    fatores: ["Primeiros 35 dias após o povoamento", "Muita matéria orgânica e lodo no fundo", "Sobra de ração", "Vibrio em contagem alta"],
    confirmacao: "PCR para os genes das toxinas PirA e PirB. Na histologia, descamação das células dos túbulos do hepatopâncreas.",
    naoConfundir: "Hepatopâncreas claro pode vir de fome, muda ou outras bactérias. Olhe vários animais e confirme no laboratório."
  },
  nhp: {
    sinais: [
      { parte: "hepatopancreas", titulo: "Hepatopâncreas aquoso e amarelado", como: "Abra a cabeça: órgão desbotado, aguado e reduzido." },
      { parte: "carapaca", titulo: "Casca frouxa e suja", como: "Procure incrustações e sujeira aderida, sinal de que o animal parou de fazer a muda direito." },
      { parte: "branquias", titulo: "Brânquias escuras", como: "Levante a lateral da carapaça e compare a cor das brânquias." },
      { parte: "cauda", titulo: "Bordas dos urópodes necrosadas", como: "Abra o leque da cauda e procure bordas escurecidas." }
    ],
    fatores: ["Água acima de 29 °C", "Salinidade acima de 25 ppt", "Fundo com muita matéria orgânica", "Mortalidade lenta e contínua no lote"],
    confirmacao: "PCR para a bactéria da NHP (Hepatobacter penaei). Na histologia, granulomas no hepatopâncreas.",
    naoConfundir: "Os sinais se parecem com os de vibriose e EHP. Só o laboratório separa."
  },
  ehp: {
    sinais: [
      { parte: "abdomen", titulo: "Camarão pequeno para a idade", como: "Na biometria, compare pesos do mesmo lote: muita diferença de tamanho e ganho de peso estagnado." },
      { parte: "hepatopancreas", titulo: "Parasita no hepatopâncreas", como: "Por fora pode não haver mudança visível. O órgão precisa ir para exame." }
    ],
    fatores: ["Pós-larvas ou reprodutores contaminados", "Esporos que ficam no solo entre ciclos", "Canibalismo e fezes de animais infectados"],
    confirmacao: "PCR ou qPCR do hepatopâncreas ou das fezes. Os esporos são muito pequenos (cerca de 1 µm) e exigem microscópio com grande aumento.",
    naoConfundir: "Crescimento lento também vem de ração insuficiente, má qualidade da água ou IHHNV."
  },
  vibriose: {
    sinais: [
      { parte: "pernas", titulo: "Manchas escuras nas patas", como: "Vire o animal e examine patas e pleópodes: pontos marrons ou pretos." },
      { parte: "antenas", titulo: "Antenas quebradas", como: "Compare o comprimento das antenas entre os animais da amostra." },
      { parte: "cauda", titulo: "Urópodes avermelhados", como: "Abra o leque da cauda e procure vermelhidão e lesões." },
      { parte: "abdomen", titulo: "Lesão escura no músculo", como: "Foco marrom ou preto sob a casca do abdômen." }
    ],
    fatores: ["Excesso de matéria orgânica", "Alcalinidade abaixo de 90 mg/L", "Oxigênio baixo", "Ferimentos de manejo ou logo após a muda"],
    confirmacao: "Contagem em placas TCBS (colônias verdes e amarelas) da água e do hepatopâncreas. Brilho no escuro indica cepas luminosas.",
    naoConfundir: "Vibrio também vive em viveiros sadios. O que importa é a contagem junto com os sinais e a causa do estresse."
  }
};
