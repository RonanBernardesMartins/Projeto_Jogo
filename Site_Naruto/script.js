// --- INICIALIZAÇÃO ---
// Este bloco espera a página HTML carregar antes de rodar qualquer JS.
// Esta é a correção mais importante.
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. POPULA A TELA DE SELEÇÃO DE PERSONAGENS
    // Cria os cards de Naruto, Sasuke, etc.
    setupCharacterSelection();

    // 2. ADICIONA O OUVINTE PARA O BOTÃO "TROCAR DE PERSONAGEM"
    // Agora o botão vai funcionar.
    document.getElementById('change-character-button').addEventListener('click', () => {
        
        // Esconde a tela de jutsus
        document.getElementById('jutsu-select-screen').classList.remove('active');
        
        // Mostra a tela de seleção de personagem novamente
        document.getElementById('character-select-screen').classList.add('active');
        
        // Reseta o estado do jogo
        playerCharacter = null;
        playerJutsus = [];
        
        // Limpa a lista de jutsus anterior (para não acumular)
        document.getElementById('jutsu-list').innerHTML = '';
        
        // Desabilita o botão de iniciar batalha
        document.getElementById('start-battle-button').disabled = true;
    });

    // 3. ADICIONA O OUVINTE PARA O BOTÃO "INICIAR BATALHA"
    // (Vamos adicionar a função que inicia a batalha aqui)
    document.getElementById('start-battle-button').addEventListener('click', () => {
        // Esta função ainda precisa ser criada, mas o botão está pronto
        startBattle(); 
    });

}); // <-- Fim do DOMContentLoaded


// --- BANCO DE DADOS DO JOGO ---

// 1. Lógica Elemental (Coração do jogo)
const elementalCounters = {
    'Katon': 'Fuuton',   // Fogo > Vento
    'Fuuton': 'Raiton',  // Vento > Raio
    'Raiton': 'Doton',   // Raio > Terra
    'Doton': 'Suiton',   // Terra > Água
    'Suiton': 'Katon'    // Água > Fogo
};

const jutsus = {
    // Katon (Fogo)
    'k_goukakyuu': { nome: 'Katon: Goukakyuu no Jutsu', elemento: 'Katon', dano: 25 },
    'k_housenka': { nome: 'Katon: Housenka no Jutsu', elemento: 'Katon', dano: 15 }, // NOVO

    // Fuuton (Vento)
    'f_rasengan': { nome: 'Rasengan', elemento: 'Fuuton', dano: 20 },
    'f_rasenshuriken': { nome: 'Fuuton: Rasenshuriken', elemento: 'Fuuton', dano: 40 },
    'f_toppa': { nome: 'Fuuton: Toppa', elemento: 'Fuuton', dano: 15 }, // NOVO

    // Raiton (Raio)
    'r_chidori': { nome: 'Chidori', elemento: 'Raiton', dano: 25 },
    'r_kirin': { nome: 'Kirin', elemento: 'Raiton', dano: 50 }, // NOVO

    // Suiton (Água)
    's_suiryuudan': { nome: 'Suiton: Suiryuudan no Jutsu', elemento: 'Suiton', dano: 20 },
    
    // Doton (Terra)
    'd_doryuuheki': { nome: 'Doton: Doryuuheki', elemento: 'Doton', dano: 10 }
};

// 3. Personagens Disponíveis (VERSÃO ATUALIZADA)
const characters = [
    {
        id: 'naruto',
        nome: 'Naruto Uzumaki',
        imagem: 'https://via.placeholder.com/150/FFA500/000000?text=Naruto',
        elemento: 'Fuuton',
        // Agora o Naruto tem 3 jutsus para escolher
        jutsusDisponiveis: ['f_rasengan', 'f_rasenshuriken', 'f_toppa'] 
    },
    {
        id: 'sasuke',
        nome: 'Sasuke Uchiha',
        imagem: 'https://via.placeholder.com/150/800080/FFFFFF?text=Sasuke',
        elemento: 'Katon',
        // Agora o Sasuke tem 4 jutsus para escolher
        jutsusDisponiveis: ['k_goukakyuu', 'r_chidori', 'k_housenka', 'r_kirin']
    },
    {
        id: 'kakashi',
        nome: 'Kakashi Hatake',
        imagem: 'https://via.placeholder.com/150/808080/FFFFFF?text=Kakashi',
        elemento: 'Raiton',
        jutsusDisponiveis: ['r_chidori', 's_suiryuudan', 'd_doryuuheki']
    }
];

// --- LÓGICA DE ESTADO DO JOGO ---
let playerCharacter;
let aiCharacter;
let playerJutsus = [];
let aiJutsus = [];
let playerHealth = 100;
let aiHealth = 100;
let isPlayerTurn = true;


// --- FUNÇÕES DE CONFIGURAÇÃO ---

// Cria os cards de personagem na primeira tela
function setupCharacterSelection() {
    const characterList = document.getElementById('character-list');
    characters.forEach(char => {
        const charCard = document.createElement('div');
        charCard.className = 'card';
        // Usamos uma imagem placeholder, troque 'char.imagem' pela sua URL
        charCard.innerHTML = `<h3>${char.nome}</h3><img src="${char.imagem}" alt="${char.nome}">`;
        
        charCard.addEventListener('click', () => {
            selectCharacter(char);
        });
        
        characterList.appendChild(charCard);
    });
}

// Chamada quando um personagem é selecionado
function selectCharacter(character) {
    playerCharacter = character;
    
    // 1. Mudar de tela
    document.getElementById('character-select-screen').classList.remove('active');
    document.getElementById('jutsu-select-screen').classList.add('active');
    
    // 2. Atualizar o título da tela de jutsu
    document.getElementById('jutsu-select-title').innerText = `Escolha 3 Jutsus para ${character.nome}`;

    // 3. Encontrar o container da lista de jutsus e limpá-lo
    const jutsuListContainer = document.getElementById('jutsu-list');
    jutsuListContainer.innerHTML = ''; // Essencial para a função "Trocar de Personagem"

    // 4. Iterar sobre os jutsus DISPONÍVEIS do personagem
    character.jutsusDisponiveis.forEach(jutsuId => {
        
        // 5. Verificar se esse jutsuId existe no nosso banco de dados 'jutsus'
        if (jutsus[jutsuId]) {
            const jutsuData = jutsus[jutsuId];
            
            // 6. Criar o card/botão para o jutsu
            const jutsuCard = document.createElement('div');
            jutsuCard.className = 'card jutsu-card'; // Usamos a classe 'card' que já temos
            
            // Adicionamos um 'data-id' para saber qual jutsu é
            jutsuCard.dataset.jutsuId = jutsuId;
            
            // Preenche o card com as informações do jutsu
            jutsuCard.innerHTML = `
                <h3>${jutsuData.nome}</h3>
                <p>Elemento: ${jutsuData.elemento}</p>
                <p>Dano: ${jutsuData.dano}</p>
            `;
            
            // 7. Adiciona o EventListener para o clique
            jutsuCard.addEventListener('click', () => {
                handleJutsuSelection(jutsuId, jutsuCard);
            });
            
            // 8. Adiciona o card na tela
            jutsuListContainer.appendChild(jutsuCard);
        } else {
            console.warn(`Jutsu com ID '${jutsuId}' não encontrado no banco de dados.`);
        }
    });
}

function handleJutsuSelection(jutsuId, cardElement) {
    const startButton = document.getElementById('start-battle-button');
    const isSelected = playerJutsus.includes(jutsuId);

    if (isSelected) {
        // ... (lógica de des-selecionar)
    } else {
        // --- SELECIONAR ---
        if (playerJutsus.length < 3) { // Permite adicionar ATÉ 3
            playerJutsus.push(jutsuId);
            cardElement.classList.add('selected');
        } else {
            alert("Você só pode escolher 3 jutsus!");
        }
    }
    
    // --- A CHECAGEM PRINCIPAL ---
    // Ela só habilita o botão se o total for EXATAMENTE 3
    if (playerJutsus.length === 3) {
        startButton.disabled = false;
    } else {
        startButton.disabled = true;
    }
}


// --- FUNÇÕES DE BATALHA ---

// (Ainda não implementamos tudo, mas esta é a estrutura)

function startBattle() {
    // 1. Escolher personagem e jutsus para a IA
    aiCharacter = characters[Math.floor(Math.random() * characters.length)]; // IA escolhe um personagem aleatório
    
    // IA escolhe 3 jutsus aleatórios dos seus jutsus disponíveis
    aiJutsus = aiCharacter.jutsusDisponiveis
        .sort(() => 0.5 - Math.random()) // Embaralha
        .slice(0, 3); // Pega os 3 primeiros

    // 2. Mudar para a tela de batalha
    document.getElementById('jutsu-select-screen').classList.remove('active');
    document.getElementById('battle-screen').classList.add('active');

    // 3. Configurar a arena de batalha com os dados
    setupArena();
}

function setupArena() {
    // Configurar lado do jogador
    document.getElementById('player-name').innerText = playerCharacter.nome;
    document.getElementById('player-image').src = playerCharacter.imagem;
    updateHealthBars(); // Seta a vida inicial (100%)

    // Configurar lado da IA
    document.getElementById('ai-name').innerText = aiCharacter.nome;
    document.getElementById('ai-image').src = aiCharacter.imagem;

    // Criar os botões de jutsu para o jogador
    const jutsuActionsContainer = document.getElementById('player-jutsus');
    jutsuActionsContainer.innerHTML = ''; // Limpa antes de adicionar

    playerJutsus.forEach(jutsuId => {
        const jutsu = jutsus[jutsuId];
        const jutsuButton = document.createElement('button');
        jutsuButton.innerText = jutsu.nome;
        
        jutsuButton.addEventListener('click', () => {
            playerTurn(jutsuId);
        });
        
        jutsuActionsContainer.appendChild(jutsuButton);
    });

    document.getElementById('action-log').innerText = `Batalha iniciada! ${playerCharacter.nome} vs ${aiCharacter.nome}`;
}


// Função para calcular o dano final
function calculateDamage(jutsu, defenderElement) {
    let finalDamage = jutsu.dano;
    
    // Verifica vantagem elemental
    if (elementalCounters[jutsu.elemento] === defenderElement) {
        finalDamage *= 1.5; // Dano aumentado em 50%
        console.log("Vantagem elemental! Dano aumentado.");
    }
    
    // Verifica desvantagem elemental
    // (Encontra qual elemento tem vantagem sobre o jutsu)
    const defenderAdvantage = Object.keys(elementalCounters).find(key => elementalCounters[key] === jutsu.elemento);
    if (defenderAdvantage === defenderElement) {
        finalDamage *= 0.5; // Dano reduzido em 50%
        console.log("Desvantagem elemental! Dano reduzido.");
    }

    return finalDamage;
}

// Função para o turno do jogador
function playerTurn(jutsuId) {
    if (!isPlayerTurn) return; // Não é o turno do jogador

    const jutsu = jutsus[jutsuId];
    const aiElement = aiCharacter.elemento;
    
    const damage = calculateDamage(jutsu, aiElement);
    aiHealth -= damage;
    if (aiHealth < 0) aiHealth = 0; // Impede vida negativa
    
    document.getElementById('action-log').innerText = `${playerCharacter.nome} usou ${jutsu.nome} e causou ${damage.toFixed(0)} de dano!`;
    updateHealthBars();
    
    isPlayerTurn = false;
    // Desabilita botões do jogador
    document.querySelectorAll('#player-jutsus button').forEach(button => button.disabled = true);
    
    checkWinner();

    if (aiHealth > 0) {
        // Atraso para a jogada da IA
        setTimeout(aiTurn, 2000); // IA joga após 2 segundos
    }
}

// Função para o turno da IA (simples)
function aiTurn() {
    if (isPlayerTurn) return; // Segurança

    // IA escolhe um jutsu aleatório dos 3 que ela tem
    const randomJutsuId = aiJutsus[Math.floor(Math.random() * aiJutsus.length)];
    const jutsu = jutsus[randomJutsuId];
    const playerElement = playerCharacter.elemento;

    const damage = calculateDamage(jutsu, playerElement);
    playerHealth -= damage;
    if (playerHealth < 0) playerHealth = 0; // Impede vida negativa

    document.getElementById('action-log').innerText = `${aiCharacter.nome} usou ${jutsu.nome} e causou ${damage.toFixed(0)} de dano!`;
    updateHealthBars();

    isPlayerTurn = true;
    // Reabilita botões do jogador
    document.querySelectorAll('#player-jutsus button').forEach(button => button.disabled = false);

    checkWinner();
}

// Atualiza as barras de vida na tela
function updateHealthBars() {
    document.getElementById('player-health').style.width = `${playerHealth}%`;
    document.getElementById('ai-health').style.width = `${aiHealth}%`;
}

// Verifica se alguém venceu
function checkWinner() {
    if (playerHealth <= 0) {
        // Desabilita os botões para não atacar mais
        document.querySelectorAll('#player-jutsus button').forEach(button => button.disabled = true);
        
        // Atraso para a mensagem de derrota
        setTimeout(() => {
            alert("Você perdeu!");
            // (Aqui você pode adicionar uma função para reiniciar o jogo)
            // location.reload(); // O jeito mais simples de reiniciar
        }, 500);

    } else if (aiHealth <= 0) {
        // Desabilita os botões
        document.querySelectorAll('#player-jutsus button').forEach(button => button.disabled = true);
        
        setTimeout(() => {
            alert("Você venceu!");
            // location.reload();
        }, 500);
    }
}