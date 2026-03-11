module.exports = {
  default: {
    require: [
      'tests/bdd/steps/**/*.ts',
      'tests/bdd/support/**/*.ts'
    ],
    requireModule: ['ts-node/register'],
    format: [
      'progress',
      'allure-cucumberjs/reporter'
    ],
    formatOptions: {
      resultsDir: 'allure-results'
    },
    paths: ['tests/bdd/features/**/*.feature'],
    publishQuiet: true,
  },
};
