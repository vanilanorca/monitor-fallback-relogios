const URL = 'https://btrzonkdprjorrgdbkea.supabase.co/rest/v1/eventos_temperatura?select=*';
const KEY = 'sb_publishable_pAJKMsirEMYH0hS6Amwazw_8dBBbgYJ'; 

function formatarData(dataUTC) {
  return new Date(dataUTC).toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo'
  });
}

function carregarDados() {
  fetch(URL, {
    headers: {
      'apikey': KEY,
      'Authorization': 'Bearer ' + KEY
    }
  })
  .then(res => res.json())
  .then(dados => {
    console.log('DADOS:', dados);

    const tabela = document.getElementById('tabela');
    const status = document.getElementById('status');
    const destaque = document.getElementById('destaque');

    tabela.innerHTML = '';

    if (!dados.length) {
      status.innerText = 'Nenhum dado encontrado';
      destaque.innerText = 'Sem dados suficientes';
      return;
    }

    status.innerText = dados.length + ' registros';

    // 🔥 CALCULAR TOP TELA
    const contador = {};

    dados.forEach(item => {
      if (!item.tela_id) return;
      contador[item.tela_id] = (contador[item.tela_id] || 0) + 1;
    });

    let telaTop = null;
    let max = 0;

    for (const tela in contador) {
      if (contador[tela] > max) {
        max = contador[tela];
        telaTop = tela;
      }
    }

    if (telaTop) {
      destaque.innerHTML = `
        🚨 Tela com mais falhas: <strong style="color: orange">${telaTop}</strong> &#8594; &#8594; <span style="color: red">(${max} ocorrências)</span>
      `;
    }

    // 🔽 ordenar por data
    dados.sort((a, b) => new Date(b.data_hora) - new Date(a.data_hora));

    dados.forEach(item => {
      const linha = document.createElement('tr');

      linha.innerHTML = `
        <td>${item.tela_id || '-'}</td>
        <td>${item.temperatura_sensor ?? '-'}</td>
        <td class="api">${item.tipo}</td>
        <td>${formatarData(item.data_hora)}</td>
      `;

      tabela.appendChild(linha);
    });
  })
  .catch(err => {
    console.error(err);
    document.getElementById('status').innerText = 'Erro ao carregar';
    document.getElementById('destaque').innerText = 'Erro ao calcular destaque';
  });
}

carregarDados();
setInterval(carregarDados, 15000);