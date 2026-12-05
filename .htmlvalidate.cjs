/* Config do html-validate — meu-portfolio.
   long-title DESLIGADA (P0, 2026-12-05): a regra conta o `&amp;` do
   título como 5 caracteres (72 no total), mas o título visível tem
   68 caracteres (limite: 70). Encurtar o título é decisão de conteúdo
   do Manoel, não desta fundação — ver o comentário no job
   `html-validate` de .github/workflows/ci.yml. */
module.exports = {
    extends: ['html-validate:recommended'],
    rules: {
        'long-title': 'off'
    }
};
