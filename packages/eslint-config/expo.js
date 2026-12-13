const expo = require('eslint-config-expo/flat');
const base = require('./base');
const prettier = require('eslint-config-prettier');

module.exports = [{ ignores: ['dist/**', '.expo/**'] }, ...base, ...expo, prettier];
