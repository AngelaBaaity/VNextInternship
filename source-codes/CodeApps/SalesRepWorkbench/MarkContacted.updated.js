var VNEXT = window.VNEXT || {};
VNEXT.Lead = VNEXT.Lead || {};
VNEXT.Opportunity = VNEXT.Opportunity || {};

(function (ns) {
  "use strict";

  const LEAD_STATE_ACTIVE = 0;
  const LEAD_STATUS_NEW = 100000000;
  const LEAD_STATUS_CONTACTED = 100000001;

  function cleanGuid(raw) {
    if (!raw) return null;
    const cleaned = String(raw).replace(/[{}]/g, "").trim();
    const guidRegex =
      /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
    return guidRegex.test(cleaned) ? cleaned.toLowerCase() : null;
  }

  function formatDateInput(dateObj) {
    return dateObj.toISOString().slice(0, 10);
  }

  ns.onLeadSave = function (executionContext) {
    const form = executionContext.getFormContext();
    const hasValue = (field) => Boolean(form.getAttribute(field)?.getValue()?.trim());
    const messageId = "vn_lead_contact_method";
    if (hasValue("vn_email") || hasValue("vn_phone")) {
      form.ui.clearFormNotification(messageId);
      return;
    }
    executionContext.getEventArgs().preventDefault();
    form.ui.setFormNotification("Enter an email address or phone number before saving the Lead.", "ERROR", messageId);
    form.getControl("vn_email")?.setFocus();
  };

  ns.onMarkContactedClick = async function (primaryControl) {
    const formContext = primaryControl;
    if (!formContext || !formContext.data || !formContext.data.entity) {
      return;
    }

    const leadId = cleanGuid(formContext.data.entity.getId());
    if (!leadId) {
      formContext.ui.setFormNotification(
        "Save the Lead, then select Mark Contacted again.",
        "INFO",
        "vn_markcontacted_unsaved"
      );
      return;
    }
    formContext.ui.clearFormNotification("vn_markcontacted_unsaved");

    const stateAttr = formContext.getAttribute("statecode");
    const statusAttr = formContext.getAttribute("statuscode");

    if (stateAttr && stateAttr.getValue() !== LEAD_STATE_ACTIVE) {
      await Xrm.Navigation.openAlertDialog({
        text: "Only active Leads can be marked as Contacted.",
      });
      return;
    }
    if (statusAttr && statusAttr.getValue() === LEAD_STATUS_CONTACTED) {
      await Xrm.Navigation.openAlertDialog({
        text: "This Lead is already in Contacted status.",
      });
      return;
    }
    if (statusAttr && statusAttr.getValue() !== LEAD_STATUS_NEW) {
      await Xrm.Navigation.openAlertDialog({
        text: "Only Leads in New status can be marked as Contacted.",
      });
      return;
    }

    if (formContext.data.entity.getIsDirty()) {
      try {
        await formContext.data.save();
      } catch (saveErr) {
        await Xrm.Navigation.openAlertDialog({
          title: "Save Required",
          text: "Please complete required fields and save the Lead before marking it Contacted.",
        });
        return;
      }
    }

    Xrm.Utility.showProgressIndicator("Updating Lead status to Contacted...");

    try {
      const lead = await Xrm.WebApi.retrieveRecord(
        "vn_lead", leadId, "?$select=statecode,statuscode,vn_nextstep,vn_nextfollowupdate,vn_email,vn_phone,vn_need"
      );
      if (lead.statecode !== LEAD_STATE_ACTIVE || lead.statuscode !== LEAD_STATUS_NEW) {
        throw new Error("Only an active New Lead can be marked as Contacted.");
      }
      const missing = [];
      if (!lead.vn_email?.trim() && !lead.vn_phone?.trim()) missing.push("Email or Phone");
      if (!lead.vn_need?.trim()) missing.push("Business Need");
      if (!lead.vn_nextstep?.trim()) missing.push("Next Step");
      if (!lead.vn_nextfollowupdate) missing.push("Next Follow-up Date");
      if (missing.length) {
        throw new Error("Complete " + missing.join(" and ") + " before marking the Lead as Contacted.");
      }

      await Xrm.WebApi.updateRecord("vn_lead", leadId, {
        statuscode: LEAD_STATUS_CONTACTED,
      });

      Xrm.Utility.closeProgressIndicator();
      await formContext.data.refresh(false);
    } catch (err) {
      Xrm.Utility.closeProgressIndicator();
      await Xrm.Navigation.openAlertDialog({
        title: "Unable to Mark Contacted",
        text:
          err?.message || "An error occurred while updating the Lead status.",
      });
    }
  };

  const qualifyingLeads = new Set();

  ns.onQualifyClick = async function (formContext) {
    if (!formContext?.data?.entity) return;
    const entity = formContext.data.entity;
    const leadId = cleanGuid(entity.getId());
    if (!leadId) {
      await Xrm.Navigation.openAlertDialog({ text: "Save the Lead before qualifying." });
      return;
    }
    if (qualifyingLeads.has(leadId)) return;
    qualifyingLeads.add(leadId);
    let resultKey;
    try {
      if (entity.getIsDirty()) await formContext.data.save();
      const base = Xrm.Utility.getGlobalContext().getClientUrl() + "/api/data/v9.2";
      const response = await fetch(base + "/vn_leads(" + leadId + ")?$select=statecode,statuscode", {
        headers: { Accept: "application/json", "OData-Version": "4.0", "OData-MaxVersion": "4.0" },
        cache: "no-store"
      });
      if (!response.ok) throw new Error("Could not read the current Lead status and version.");
      const lead = await response.json();
      if (lead.statecode !== LEAD_STATE_ACTIVE || lead.statuscode !== LEAD_STATUS_CONTACTED) {
        throw new Error("Only active Leads in Contacted status can be qualified.");
      }
      const version = /^W\/"(\d+)"$/.exec(lead["@odata.etag"] || "");
      if (!version) throw new Error("Refresh the Lead and try again. Its version could not be read.");
      const company = formContext.getAttribute("vn_companyname")?.getValue() || "New Account";
      const date = formContext.getAttribute("vn_buyingtargetdate")?.getValue() || new Date(Date.now() + 30 * 86400000);
      const dateText = [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
      const token = crypto.randomUUID();
      resultKey = "vn.qualify." + token;
      await Xrm.Navigation.navigateTo({
        pageType: "webresource",
        webresourceName: "vn_QualifyLeadDialog.html",
        data: JSON.stringify({ leadId, version: version[1], name: company + " - Opportunity", date: dateText, token })
      }, { target: 2, position: 1, width: 650, height: { value: 88, unit: "%" }, title: "Qualify Lead" });
      let opportunityId;
      try { opportunityId = cleanGuid(sessionStorage.getItem(resultKey)); } catch (_) { /* Refresh below. */ }
      await formContext.data.refresh(false);
      if (opportunityId) await Xrm.Navigation.openForm({ entityName: "vn_opportunity", entityId: opportunityId });
    } catch (error) {
      await Xrm.Navigation.openAlertDialog({ title: "Qualify Lead", text: error.message || "Could not complete the command." });
    } finally {
      qualifyingLeads.delete(leadId);
      try { if (resultKey) sessionStorage.removeItem(resultKey); } catch (_) { /* Storage is optional. */ }
    }
  };


})(VNEXT.Lead);

(function (oppNs) {
  "use strict";

  const OPP_STATE_OPEN = 0;

  function cleanGuid(raw) {
    if (!raw) return null;
    const cleaned = String(raw).replace(/[{}]/g, "").trim();
    const guidRegex =
      /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
    return guidRegex.test(cleaned) ? cleaned.toLowerCase() : null;
  }

  // Lock Stage/Probability fields and block manual stage jumps in the BPF UI
  oppNs.lockStageAndBpf = function (executionContext) {
    const formContext = executionContext.getFormContext();
    if (!formContext) return;

    // Adjust field names if your Opportunity stage/probability logical names differ
    ["vn_stage", "vn_probability", "stage", "probability"].forEach(
      function (fieldName) {
        const attr = formContext.getAttribute(fieldName);
        if (attr && attr.controls) {
          attr.controls.forEach(function (ctrl) {
            ctrl.setDisabled(true);
          });
        }
      },
    );

    if (formContext.data && formContext.data.process) {
      formContext.data.process.addOnPreStageChange(function (stageArgs) {
        if (stageArgs && typeof stageArgs.getPreventDefault === "function") {
          stageArgs.getPreventDefault();
        }
      });
    }
  };

  // Normal adjacent advance command: Qualify -> Develop -> Propose -> Close
  oppNs.onAdvanceStageClick = async function (primaryControl) {
    const formContext = primaryControl;
    if (!formContext || !formContext.data || !formContext.data.entity) {
      return;
    }

    const opportunityId = cleanGuid(formContext.data.entity.getId());
    if (!opportunityId) {
      await Xrm.Navigation.openAlertDialog({
        text: "Save the Opportunity before advancing its stage.",
      });
      return;
    }

    const stateAttr = formContext.getAttribute("statecode");
    if (stateAttr && stateAttr.getValue() !== OPP_STATE_OPEN) {
      await Xrm.Navigation.openAlertDialog({
        title: "Stage Change Blocked",
        text: "Closed Opportunities cannot advance stages.",
      });
      return;
    }

    if (formContext.data.entity.getIsDirty()) {
      try {
        await formContext.data.save();
      } catch (saveErr) {
        await Xrm.Navigation.openAlertDialog({
          title: "Save Required",
          text: "Please fix validation errors and save the Opportunity before advancing.",
        });
        return;
      }
    }

    const clientUrl = Xrm.Utility.getGlobalContext().getClientUrl();
    const apiBase = `${clientUrl}/api/data/v9.2`;

    let expectedRowVersion = null;
    try {
      const oppRes = await fetch(
        `${apiBase}/vn_opportunities(${opportunityId})?$select=vn_opportunityid,statecode`,
        {
          headers: {
            Accept: "application/json",
            "OData-MaxVersion": "4.0",
            "OData-Version": "4.0",
          },
        },
      );

      if (oppRes.ok) {
        const oppData = await oppRes.json();
        if (
          oppData.statecode !== undefined &&
          oppData.statecode !== OPP_STATE_OPEN
        ) {
          await Xrm.Navigation.openAlertDialog({
            title: "Stage Change Blocked",
            text: "Closed Opportunities cannot advance stages.",
          });
          return;
        }
        const versionMatch = /^W\/"(\d+)"$/.exec(oppData["@odata.etag"] || "");
        if (versionMatch) {
          expectedRowVersion = versionMatch[1];
        }
      }
    } catch (_) {
      // Server plugin remains the authoritative validator if read is skipped
    }

    Xrm.Utility.showProgressIndicator("Advancing Opportunity stage...");

    try {
      const payload = expectedRowVersion
        ? { ExpectedRowVersion: expectedRowVersion }
        : {};

      const actionRes = await fetch(
        `${apiBase}/vn_opportunities(${opportunityId})/Microsoft.Dynamics.CRM.vn_TransitionOpportunity`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            Accept: "application/json",
            "OData-MaxVersion": "4.0",
            "OData-Version": "4.0",
          },
          body: JSON.stringify(payload),
        },
      );

      let resultBody = null;
      try {
        resultBody = await actionRes.json();
      } catch (_) {
        resultBody = null;
      }

      Xrm.Utility.closeProgressIndicator();

      if (!actionRes.ok) {
        const errMsg =
          resultBody?.error?.message || "Unable to advance Opportunity stage.";
        await Xrm.Navigation.openAlertDialog({
          title: "Stage Advance Blocked",
          text: errMsg,
        });
        await formContext.data.refresh(false);
        return;
      }

      await formContext.data.refresh(false);
      oppNs.lockStageAndBpf({ getFormContext: () => formContext });
    } catch (err) {
      Xrm.Utility.closeProgressIndicator();
      await Xrm.Navigation.openAlertDialog({
        title: "Stage Advance Error",
        text:
          err?.message ||
          "An unexpected error occurred while advancing the Opportunity stage.",
      });
      await formContext.data.refresh(false);
    }
  };
})(VNEXT.Opportunity);
