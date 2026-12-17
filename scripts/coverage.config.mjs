// Configuração do coverage gate (A82/F61, 17/12/2026).
// thresholds = ratchet medido: js/analytics.js mede 100% de linhas
// executáveis na suíte (V8 coverage do Node, scripts/coverage-gate.mjs);
// o piso fica em 95% — só sobe, nunca desce. Abaixo do threshold o
// gate sai com exit 1 e o CI reprova.
export default {
    thresholds: { lines: 95 },
    // Alvos que o V8 coverage do processo Node enxerga. script.js e
    // js/dom.js/interacoes.js/terminal.js rodam dentro do jsdom (vm)
    // e não aparecem no V8 coverage — provado em 16/12/2026; são
    // cobertos pelos testes DOM/adversário/fuzz/estados, sem
    // percentual inventado.
    targets: ['js/analytics.js'],
    tests: [
        'tests/dom.test.js', 'tests/p1.test.js', 'tests/p2.test.js',
        'tests/adversario.test.js', 'tests/fuzz.test.js',
        'tests/elevacao.test.js', 'tests/estados.test.js'
    ]
};
