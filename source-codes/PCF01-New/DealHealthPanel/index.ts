import { IInputs, IOutputs } from "./generated/ManifestTypes";
import * as React from "react";
import { DealHealthPanel as DealHealthPanelView } from "./DealHealthPanel";

export class DealHealthPanel implements ComponentFramework.ReactControl<
  IInputs,
  IOutputs
> {
  private lifetime = new AbortController();

  private deriveStateCode(statuscode: number | null): number | null {
    switch (statuscode) {
      case 127440003: // Open
        return 0;
      case 127440001: // Won
      case 127440002: // Lost
        return 1;
      default:
        return null;
    }
  }

  public init(
    context: ComponentFramework.Context<IInputs>,
    _notifyOutputChanged: () => void,
    _state: ComponentFramework.Dictionary,
  ): void {
    context.mode.trackContainerResize(true);
  }

  public updateView(
    context: ComponentFramework.Context<IInputs>,
  ): React.ReactElement {
    const { lastProgressOn, expectedCloseDate, nextFollowupDate, stage, statuscode, nextStep } =
      context.parameters;

    return React.createElement(DealHealthPanelView, {
      lastProgressOn: lastProgressOn.raw,
      expectedCloseDate: expectedCloseDate.raw,
      nextFollowupDate: nextFollowupDate.raw,
      stage: stage.raw,
      stateCode: this.deriveStateCode(statuscode.raw),
      nextStep: nextStep.raw,
      lifetime: this.lifetime.signal,
    });
  }

  public getOutputs(): IOutputs {
    return {};
  }

  public destroy(): void {
    this.lifetime.abort();
  }
}
