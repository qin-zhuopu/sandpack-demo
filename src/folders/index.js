import hello from "./hello";
import helloWorld from "./hello-world";
import reactCounter from "./react-counter";
import reactSingle from "./react-single";
import vanillaJs from "./vanilla-js";

const folders = {
  hello,
  "hello-world": helloWorld,
  "react-counter": reactCounter,
  "react-single": reactSingle,
  "vanilla-js": vanillaJs,
};

export default folders;
