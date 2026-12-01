/** No autofix: `{token}` vs `token.var()` depends on whether the value is statically extracted. */

/** Token categories only; utility vars like `--blur` are not hashed. */
const TOKEN_VAR_PATTERN =
  /var\(\s*--(colors|fonts|font-sizes|font-weights|letter-spacings|line-heights|spacing|radii|shadows|opacity|sizes|z-index|durations|easings)-/;

/** @type {import("oxlint/plugins-dev").Rule} */
const noTokenVar = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow hand-written Panda token CSS variables, which are hashed in production.",
    },
    messages: {
      rawTokenVar:
        'Hand-written Panda token variable. Token variables are hashed in production, so this resolves to nothing and the declaration is dropped. Use `{token.path}` in a style value, or `token.var("token.path")` for runtime styles.',
    },
  },
  create(context) {
    function check(node, text) {
      if (typeof text === "string" && TOKEN_VAR_PATTERN.test(text)) {
        context.report({ node, messageId: "rawTokenVar" });
      }
    }
    return {
      Literal(node) {
        check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.cooked ?? node.value.raw);
      },
    };
  },
};

export default {
  meta: { name: "panda-tokens" },
  rules: { "no-token-var": noTokenVar },
};
