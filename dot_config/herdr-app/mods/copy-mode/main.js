import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { run, props, closeOverlay, focused, theme } from "herdr";

const MOVES = {
  h: "left",
  left: "left",
  j: "down",
  down: "down",
  k: "up",
  up: "up",
  l: "right",
  right: "right",
  "0": "line_start",
  home: "line_start",
  $: "line_end",
  end: "line_end",
  pageup: "page_up",
  pagedown: "page_down",
};

export default class CopyMode extends View {
  init(_props, cx) {
    this.handle = cx.focus_handle();
    this.handle.focus();
    this.lineMode = false;
    this.anchor = null;
    this.lineRow = 0;
    run("terminal.select", {});
  }

  close(copy) {
    if (copy) run("terminal.copy", {});
    run("terminal.clear_selection", {});
    closeOverlay(props().overlay);
  }

  moveLine(delta) {
    this.lineRow = Math.max(0, this.lineRow + delta);
    run("terminal.select", { at: this.anchor, to: { row: this.lineRow, col: 0 }, mode: "line" });
  }

  onKey(e, cx) {
    const k = e.key;
    const m = e.modifiers ?? {};
    const end = focused()?.selection?.end;

    if (k === "escape" || k === "q" || (k === "c" && m.control)) {
      this.close(false);
    } else if (k === "y" || k === "enter") {
      this.close(true);
    } else if (k.toLowerCase() === "v" && m.shift) {
      this.lineMode = true;
      this.anchor = end ?? { row: 0, col: 0 };
      this.lineRow = this.anchor.row;
      run("terminal.select", { at: this.anchor, to: this.anchor, mode: "line" });
    } else if (k === "space" || k.toLowerCase() === "v") {
      this.lineMode = false;
      run("terminal.select", end ? { at: end } : {});
    } else if (this.lineMode && (k === "j" || k === "down")) {
      this.moveLine(1);
    } else if (this.lineMode && (k === "k" || k === "up")) {
      this.moveLine(-1);
    } else if (k === "u" && m.control) {
      if (this.lineMode) this.moveLine(-10);
      else run("terminal.adjust_selection", { direction: "page_up" });
    } else if (k === "d" && m.control) {
      if (this.lineMode) this.moveLine(10);
      else run("terminal.adjust_selection", { direction: "page_down" });
    } else if (k === "G" || (k === "g" && m.shift)) {
      this.lineMode = false;
      run("terminal.adjust_selection", { direction: "end" });
    } else if (k === "g") {
      if (this.lineMode) this.moveLine(-this.lineRow);
      else run("terminal.adjust_selection", { direction: "home" });
    } else if (MOVES[k]) {
      this.lineMode = false;
      run("terminal.adjust_selection", { direction: MOVES[k] });
    } else {
      return;
    }
    cx.stop_propagation();
  }

  render() {
    const t = theme();
    return h_flex()
      .id("copy-mode")
      .track_focus(this.handle)
      .on_key_down((e, cx) => this.onKey(e, cx))
      .size_full()
      .px(12)
      .gap(10)
      .items_center()
      .rounded(8)
      .border_1()
      .border_color(t.border)
      .bg(t.popover)
      .text_size(12)
      .child(div().font_semibold().text_color(t.accent).child("COPY"))
      .child(div().flex_1().text_color(t.muted).child("hjkl move · space/v anchor · V line · y/enter copy · q/esc"))
      .child(div().text_color(t.dim).cursor_pointer().on_click(() => this.close(false)).child("Esc"));
  }
}
