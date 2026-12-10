import { View, div } from "gpui-kit";
import { run, props, closeOverlay, focused, spaces, panes } from "herdr";

export default class SafeClosePane extends View {
  init() {
    const overlay = props()?.overlay;
    if (!overlay) return;
    const f = focused();
    const sp = f?.space ? spaces().find((s) => s.id === f.space) : null;
    const sameMachine = sp ? spaces().filter((s) => s.machine === sp.machine) : [];
    const tabPanes = f?.tab ? panes().filter((p) => p.tab === f.tab) : [];

    if (sp && sameMachine.length === 1 && sp.tabs.length <= 1 && tabPanes.length <= 1) {
      run("space.new", sp.machine ? { machine: sp.machine, folder: "~" } : { folder: "~" });
      run("space.close", { id: sp.id, confirmed: true });
    } else {
      run("pane.close", {});
    }
    closeOverlay(overlay);
  }

  render() {
    return div().size_full();
  }
}
