import { Component, type ReactNode } from "react";

// Without this, a failed 3D chunk or model download blanks the whole page.
export class HideOnError extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
