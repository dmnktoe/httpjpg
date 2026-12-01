/** The order is hardcoded, not read from the Panda config, so the plugin has no runtime deps. */

/** Cascade-safe order: a shorthand must precede its longhands. First occurrence wins. */
const PROPERTY_ORDER = [
  "position",
  "inset",
  "insetInline",
  "insetBlock",
  "insetInlineStart",
  "insetInlineEnd",
  "top",
  "right",
  "bottom",
  "left",
  "float",
  "clear",
  "zIndex",
  "z",

  "boxSizing",
  "display",
  "visibility",
  "content",

  "flex",
  "flexBasis",
  "flexDirection",
  "flexFlow",
  "flexGrow",
  "flexShrink",
  "flexWrap",
  "order",
  "grid",
  "gridArea",
  "gridTemplate",
  "gridTemplateAreas",
  "gridTemplateColumns",
  "gridTemplateRows",
  "gridColumn",
  "gridColumnStart",
  "gridColumnEnd",
  "gridRow",
  "gridRowStart",
  "gridRowEnd",
  "gridAutoColumns",
  "gridAutoRows",
  "gridAutoFlow",
  "placeContent",
  "placeItems",
  "placeSelf",
  "justifyContent",
  "justifyItems",
  "justifySelf",
  "alignContent",
  "alignItems",
  "alignSelf",
  "gap",
  "gapX",
  "gapY",
  "rowGap",
  "columnGap",

  "boxSize",
  "aspectRatio",
  "w",
  "width",
  "minW",
  "minWidth",
  "maxW",
  "maxWidth",
  "h",
  "height",
  "minH",
  "minHeight",
  "maxH",
  "maxHeight",

  "m",
  "margin",
  "mx",
  "marginInline",
  "my",
  "marginBlock",
  "mt",
  "marginTop",
  "mr",
  "marginRight",
  "mb",
  "marginBottom",
  "ml",
  "marginLeft",
  "marginInlineStart",
  "marginInlineEnd",
  "marginBlockStart",
  "marginBlockEnd",
  "p",
  "padding",
  "px",
  "paddingInline",
  "py",
  "paddingBlock",
  "pt",
  "paddingTop",
  "pr",
  "paddingRight",
  "pb",
  "paddingBottom",
  "pl",
  "paddingLeft",
  "paddingInlineStart",
  "paddingInlineEnd",
  "paddingBlockStart",
  "paddingBlockEnd",

  "color",
  "textColor",
  "opacity",

  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "fontVariant",
  "fontFeatureSettings",
  "lineHeight",
  "letterSpacing",
  "textAlign",
  "textTransform",
  "textDecoration",
  "textDecorationColor",
  "textDecorationStyle",
  "textDecorationThickness",
  "textOverflow",
  "textWrap",
  "textIndent",
  "verticalAlign",
  "whiteSpace",
  "wordBreak",
  "wordWrap",
  "overflowWrap",
  "writingMode",

  "bg",
  "background",
  "bgColor",
  "backgroundColor",
  "bgGradient",
  "backgroundGradient",
  "gradientFrom",
  "gradientVia",
  "gradientTo",
  "bgImage",
  "backgroundImage",
  "bgSize",
  "backgroundSize",
  "bgPosition",
  "backgroundPosition",
  "bgRepeat",
  "backgroundRepeat",
  "bgAttachment",
  "backgroundAttachment",
  "bgClip",
  "backgroundClip",
  "bgOrigin",
  "backgroundOrigin",
  "bgBlendMode",
  "backgroundBlendMode",

  "border",
  "borderColor",
  "borderStyle",
  "borderWidth",
  "borderTop",
  "borderTopColor",
  "borderTopStyle",
  "borderTopWidth",
  "borderRight",
  "borderRightColor",
  "borderRightStyle",
  "borderRightWidth",
  "borderBottom",
  "borderBottomColor",
  "borderBottomStyle",
  "borderBottomWidth",
  "borderLeft",
  "borderLeftColor",
  "borderLeftStyle",
  "borderLeftWidth",
  "borderInline",
  "borderInlineColor",
  "borderInlineStyle",
  "borderInlineWidth",
  "borderInlineStart",
  "borderInlineEnd",
  "borderBlock",
  "borderBlockColor",
  "borderBlockStyle",
  "borderBlockWidth",
  "borderBlockStart",
  "borderBlockEnd",
  "rounded",
  "borderRadius",
  "roundedTopLeft",
  "borderTopLeftRadius",
  "roundedTopRight",
  "borderTopRightRadius",
  "roundedBottomLeft",
  "borderBottomLeftRadius",
  "roundedBottomRight",
  "borderBottomRightRadius",
  "borderTopRadius",
  "borderRightRadius",
  "borderBottomRadius",
  "borderLeftRadius",
  "outline",
  "outlineColor",
  "outlineStyle",
  "outlineWidth",
  "outlineOffset",

  "shadow",
  "boxShadow",
  "shadowColor",
  "mixBlendMode",
  "filter",
  "backdropFilter",
  "backdropBlur",

  "tableLayout",
  "borderCollapse",
  "borderSpacing",
  "captionSide",
  "listStyle",
  "listStyleType",
  "listStylePosition",
  "listStyleImage",

  "transform",
  "transformOrigin",
  "transformStyle",
  "translate",
  "translateX",
  "translateY",
  "scale",
  "scaleX",
  "scaleY",
  "rotate",
  "skewX",
  "skewY",
  "perspective",
  "perspectiveOrigin",

  "transition",
  "transitionProperty",
  "transitionDuration",
  "transitionTimingFunction",
  "transitionDelay",
  "willChange",
  "animation",
  "animationName",
  "animationDuration",
  "animationTimingFunction",
  "animationDelay",
  "animationIterationCount",
  "animationDirection",
  "animationFillMode",
  "animationPlayState",

  "appearance",
  "cursor",
  "pointerEvents",
  "userSelect",
  "resize",
  "touchAction",
  "caretColor",
  "accentColor",
  "scrollBehavior",
  "scrollMargin",
  "scrollPadding",
  "scrollSnapType",
  "scrollSnapAlign",
  "scrollSnapStop",
  "overflow",
  "overflowX",
  "overflowY",
  "overscrollBehavior",
  "overscrollBehaviorX",
  "overscrollBehaviorY",
  "objectFit",
  "objectPosition",
];

const ORDER_INDEX = new Map();
for (let i = 0; i < PROPERTY_ORDER.length; i++) {
  const name = PROPERTY_ORDER[i];
  if (!ORDER_INDEX.has(name)) ORDER_INDEX.set(name, i);
}

/** Only `css()`: `cva`/`sva`/pattern keys (`variants`, a variant named `color`) collide with props. */
const STYLE_FUNCTIONS = new Set(["css"]);

const KNOWN_BASE = 0;
const UNKNOWN_BASE = 1_000_000;
const NESTED_BASE = 2_000_000;

function staticKeyName(prop) {
  if (prop.type !== "Property" || prop.computed || prop.method || prop.kind !== "init") return null;
  const key = prop.key;
  if (key.type === "Identifier") return key.name;
  if (key.type === "Literal" && typeof key.value === "string") return key.value;
  return null;
}

function levelReorderInfo(objNode) {
  const props = objNode.properties;
  if (props.length < 2) return { reorder: false };

  for (const prop of props) {
    // Spreads and dynamic keys make reordering unsafe (cascade / semantics).
    if (prop.type !== "Property") return { reorder: false };
    if (staticKeyName(prop) === null) return { reorder: false };
  }

  const ranked = props.map((prop, index) => ({ prop, index, rank: rankOf(prop) }));
  const sorted = ranked.slice().sort((a, b) => a.rank - b.rank || a.index - b.index);
  const reorder = sorted.some((entry, position) => entry.index !== position);
  return { reorder, sorted: sorted.map((entry) => entry.prop) };
}

/** A known prop ranks by group even with a responsive `{ base, md }` value; unknown objects go last. */
function rankOf(prop) {
  const name = staticKeyName(prop);
  const index = name === null ? undefined : ORDER_INDEX.get(name);
  if (index !== undefined) return KNOWN_BASE + index;
  if (prop.value.type === "ObjectExpression") return NESTED_BASE;
  return UNKNOWN_BASE;
}

/** Only outermost out-of-order objects: rebuilding one fixes its descendants, so fixes never overlap. */
function collectEmitPoints(objNode, ancestorReordered, out) {
  const info = levelReorderInfo(objNode);
  if (info.reorder && !ancestorReordered) out.push(objNode);

  const nextAncestorReordered = ancestorReordered || info.reorder;
  for (const prop of objNode.properties) {
    if (prop.type === "Property") descendValue(prop.value, nextAncestorReordered, out);
    else if (prop.type === "SpreadElement") descendValue(prop.argument, nextAncestorReordered, out);
  }
}

function descendValue(value, ancestorReordered, out) {
  if (!value) return;
  if (value.type === "ObjectExpression") collectEmitPoints(value, ancestorReordered, out);
  else if (value.type === "ArrayExpression") {
    for (const element of value.elements) descendValue(element, ancestorReordered, out);
  }
}

function rebuild(objNode, source) {
  const props = objNode.properties;
  if (props.length === 0) return "{}";

  const info = levelReorderInfo(objNode);
  const order = info.reorder && info.sorted ? info.sorted : props;
  const parts = order.map((element) => serialize(element, source));
  return `{ ${parts.join(", ")} }`;
}

function serialize(element, source) {
  if (element.type === "SpreadElement") return source.getText(element);
  if (element.shorthand || element.computed || element.method || element.kind !== "init") {
    return source.getText(element);
  }
  return `${source.getText(element.key)}: ${rebuildValue(element.value, source)}`;
}

function rebuildValue(value, source) {
  if (!value) return "";
  if (value.type === "ObjectExpression") return rebuild(value, source);
  if (value.type === "ArrayExpression") {
    const items = value.elements.map((element) => rebuildValue(element, source));
    return `[${items.join(", ")}]`;
  }
  return source.getText(value);
}

/** Bails on any comment inside: rebuilding the object would drop it. */
function processRoot(rootObj, context) {
  const source = context.sourceCode;
  if (source.getCommentsInside(rootObj).length > 0) return;

  const emitPoints = [];
  collectEmitPoints(rootObj, false, emitPoints);
  if (emitPoints.length === 0) return;

  context.report({
    node: rootObj,
    messageId: "unsorted",
    fix(fixer) {
      return emitPoints.map((obj) => fixer.replaceTextRange(obj.range, rebuild(obj, source)));
    },
  });
}

/** @type {import("oxlint/plugins-dev").Rule} */
const sortProperties = {
  meta: {
    type: "suggestion",
    fixable: "code",
    docs: {
      description: "Sort Panda CSS style properties into a fixed group-based order.",
    },
    messages: {
      unsorted: "Panda CSS style properties are not sorted.",
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        if (node.callee.type !== "Identifier" || !STYLE_FUNCTIONS.has(node.callee.name)) return;
        for (const arg of node.arguments) {
          if (arg.type === "ObjectExpression") processRoot(arg, context);
        }
      },
      JSXAttribute(node) {
        if (node.name.type !== "JSXIdentifier" || node.name.name !== "css") return;
        const value = node.value;
        if (
          value &&
          value.type === "JSXExpressionContainer" &&
          value.expression.type === "ObjectExpression"
        ) {
          processRoot(value.expression, context);
        }
      },
    };
  },
};

export default {
  meta: { name: "panda" },
  rules: { "sort-properties": sortProperties },
};
