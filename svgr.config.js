module.exports = {
  typescript: true,
  jsxRuntime: "automatic",
  // The generation command formats the output with the project's Prettier.
  prettier: false,
  svgoConfig: {
    plugins: [
      {
        name: "preset-default",
        // Keep the original coordinate system when callers resize an icon.
        params: { overrides: { removeViewBox: false } },
      },
      "prefixIds",
    ],
  },
  template: ({ imports, interfaces, componentName, props, jsx }, { tpl }) => {
    // Keep SVGR's prefix when the file name would produce a numeric identifier.
    const name = componentName.replace(/^Svg(?=[A-Z])/, "");

    return tpl`
      ${imports}
      ${interfaces}

      export const ${name} = (${props}) => ${jsx};
    `;
  },
};
