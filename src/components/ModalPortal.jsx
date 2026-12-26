import { useEffect } from "react";
import { createPortal } from "react-dom";

let scrollLockCount = 0;
let previousOverflow = {};

function ModalPortal({ children }) {
  useEffect(() => {
    if (scrollLockCount === 0) {
      previousOverflow = {
        body: document.body.style.overflow,
        document: document.documentElement.style.overflow
      };
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    }

    scrollLockCount += 1;

    return () => {
      scrollLockCount -= 1;
      if (scrollLockCount === 0) {
        document.body.style.overflow = previousOverflow.body;
        document.documentElement.style.overflow = previousOverflow.document;
      }
    };
  }, []);

  return createPortal(children, document.body);
}

export default ModalPortal;
