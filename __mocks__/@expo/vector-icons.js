const React = require('react');

const Ionicons = (props) =>
  React.createElement('span', {
    'data-icon-name': props.name,
    'data-icon-size': props.size,
  });

module.exports = { Ionicons };
