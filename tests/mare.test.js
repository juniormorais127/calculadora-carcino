import test from 'node:test';
import assert from 'node:assert/strict';
import { hojeEmSergipe, luaDoDia, maresDoDia, somarDias } from '../src/services/mare.js';

// Símbolos de lua impressos na tábua DHN 2027, mês a mês
const LUAS_DA_TABUA = {
  nova: ['01-07', '02-06', '03-08', '04-06', '05-06', '06-04', '07-04', '08-02', '08-31', '09-30', '10-29', '11-28', '12-27'],
  crescente: ['01-15', '02-14', '03-15', '04-13', '05-13', '06-11', '07-10', '08-09', '09-07', '10-07', '11-06', '12-06'],
  cheia: ['01-22', '02-20', '03-22', '04-20', '05-20', '06-19', '07-18', '08-17', '09-15', '10-15', '11-14', '12-13'],
  minguante: ['01-29', '02-28', '03-30', '04-28', '05-28', '06-27', '07-26', '08-25', '09-23', '10-22', '11-21', '12-20'],
};

test('fases calculadas coincidem com as impressas na tábua de 2027', () => {
  const nomes = { 'Lua nova': 'nova', 'Quarto crescente': 'crescente', 'Lua cheia': 'cheia', 'Quarto minguante': 'minguante' };
  const achadas = { nova: [], crescente: [], cheia: [], minguante: [] };
  for (let d = '2027-01-01'; d <= '2027-12-31'; d = somarDias(d, 1)) {
    const lua = luaDoDia(d);
    if (lua.faseExata) achadas[nomes[lua.nome]].push(d.slice(5));
  }
  assert.deepEqual(achadas, LUAS_DA_TABUA);
});

test('marés de dias conferidos na tábua, com preamar e baixa-mar', () => {
  assert.deepEqual(maresDoDia('2027-01-01').map(m => [m.hora, m.altura, m.tipo]), [
    ['0501', 0.62, 'baixamar'], ['1101', 1.58, 'preamar'], ['1725', 0.68, 'baixamar'], ['2340', 1.64, 'preamar'],
  ]);
  assert.deepEqual(maresDoDia('2027-09-01').map(m => [m.hora, m.altura]), [
    ['0347', 2.51], ['1008', -0.06], ['1610', 2.35], ['2219', 0.07],
  ]);
  assert.deepEqual(maresDoDia('2027-12-31').map(m => [m.hora, m.altura]), [
    ['0549', 1.85], ['1147', 0.48], ['1755', 1.96],
  ]);
});

test('todos os dias de 2027 alternam preamar e baixa-mar', () => {
  let anterior;
  for (let d = '2027-01-01'; d <= '2027-12-31'; d = somarDias(d, 1)) {
    for (const mare of maresDoDia(d)) {
      assert.notEqual(mare.tipo, anterior, `${d} ${mare.hora}`);
      anterior = mare.tipo;
    }
  }
});

test('ano sem tábua não reaproveita dados de outro ano', () => {
  assert.equal(maresDoDia('2028-01-02'), null);
});

test('data de hoje segue o fuso de Sergipe', () => {
  assert.equal(hojeEmSergipe(new Date('2027-01-02T02:00:00Z')), '2027-01-01');
});
