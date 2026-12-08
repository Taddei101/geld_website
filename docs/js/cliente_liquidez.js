async function carregarLiquidez() {
  const caixa = document.getElementById('liquidez');
  if (!caixa) return;
  let d;
  try {
    const r = await fetch(API + '/api/cliente/liquidez', { headers: { Authorization: 'Bearer ' + token } });
    d = r.ok ? await r.json() : null;
  } catch (e) {
    d = null;
  }
  const faixas = d && d.total ? d.faixas.filter(f => f.valor > 0) : [];
  if (!faixas.length) return caixa.remove();

  const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const pct = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  const prazo = a => a.dias === null ? '' : a.dias === 0 ? ' · D+0' : ' · ' + a.dias + ' dias';
  const detalhe = f => f.ativos.slice(0, 6).map(a => a.nome + prazo(a)).join('<br>')
    + (f.ativos.length > 6 ? `<br>e mais ${f.ativos.length - 6}` : '');

  caixa.classList.remove('d-none');
  document.getElementById('liquidez-mes').textContent = 'Posição de ' + d.mes;
  document.getElementById('liquidez-tabela').innerHTML = faixas.map(f => `
    <tr><td>${f.faixa}</td><td class="text-end">${brl(f.valor)}</td>
    <td class="text-end">${pct(f.percentual)}</td><td class="text-end">${pct(f.acumulado)}</td></tr>`).join('');

  const x = faixas.map(f => f.faixa);
  Plotly.react('grafico-liquidez', [
    {
      type: 'bar', name: 'Valor', x, y: faixas.map(f => f.valor),
      marker: { color: faixas.map(f => f.faixa === 'Prazo não informado' ? '#D0D5DD' : '#0057FF') },
      customdata: faixas.map(f => [pct(f.percentual), detalhe(f), brl(f.valor)]),
      hovertemplate: '<b>%{x}</b><br>%{customdata[2]} · %{customdata[0]}<br><br>%{customdata[1]}<extra></extra>',
    },
    {
      type: 'scatter', mode: 'lines+markers+text', name: 'Acumulado', x, y: faixas.map(f => f.acumulado), yaxis: 'y2',
      line: { color: '#101828', width: 2 }, marker: { size: 7, color: '#101828' },
      text: faixas.map(f => pct(f.acumulado)), textposition: 'top center', textfont: { size: 11, color: '#101828' },
      hovertemplate: 'Disponível até aqui: %{y:.1f}%<extra></extra>',
    },
  ], {
    separators: ',.',
    dragmode: false,
    margin: { t: 20, r: 10, l: 10, b: 30 },
    xaxis: { fixedrange: true, automargin: true },
    yaxis: { tickprefix: 'R$ ', tickformat: ',.0f', automargin: true, fixedrange: true, rangemode: 'tozero' },
    yaxis2: { overlaying: 'y', side: 'right', range: [0, 115], ticksuffix: '%', showgrid: false, automargin: true, fixedrange: true },
    showlegend: false,
    bargap: 0.45,
  }, { responsive: true, displayModeBar: false, doubleClick: false });
}
