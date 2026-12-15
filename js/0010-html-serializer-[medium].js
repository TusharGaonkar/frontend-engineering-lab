// Medium 
// SerializeHTML recursively converts a tree of tag objects and text children into a tab-indented HTML string
const tree = {
  tag: "body",
  children: [
    {
      tag: "div",
      children: [
        {
          tag: "span",
          children: ["foo", "bar"],
        },
      ],
    },
    {
      tag: "div",
      children: ["baz"],
    },
  ],
};

console.log(serializeHTML(tree));
/*
Expected output:
<body>
	<div>
		<span>
			foo
			bar
		</span>
	</div>
	<div>
		baz
	</div>
</body>
*/


// My solution
export default function serializeHTML(root, depth = 0) {
  const indent = "\t".repeat(depth);

  if (typeof root !== "object" || root === null) {
    return `${indent}${String(root)}`;
  }

  const { tag, children } = root;
  const openTag = tag ? `${indent}<${tag}>` : "";
  const closeTag = tag ? `${indent}</${tag}>` : "";

  if (!Array.isArray(children) || children.length === 0) {
    return `${openTag}${closeTag}`;
  }

  const serializedChildren = children
    .map((child) => serializeHTML(child, depth + 1))
    .join("\n");

  return `${openTag}\n${serializedChildren}\n${closeTag}`;
}

