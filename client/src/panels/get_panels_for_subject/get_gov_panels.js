import {
  // shared all
  declare_welcome_mat_panel,
  declare_financial_key_concepts_panel,

  // shared gov, dept, crso, program
  declare_results_key_concepts_panel,
  declare_late_results_warning_panel,
  declare_temp_untabled_warning_panel,
  declare_late_actual_resources_panel,
  declare_late_planned_resources_panel,
  declare_late_planned_fte_panel,
  declare_special_warrants_warning_panel,

  // shared gov, dept
  declare_links_to_rpb_panel,
  declare_in_year_voted_stat_split_panel,
  declare_in_year_estimates_split_panel,
  declare_historical_g_and_c_panel,
  declare_auth_exp_planned_spending_panel,
  declare_people_key_concepts_panel,
  declare_employee_totals_panel,
  declare_employee_prov_panel,
  declare_employee_type_panel,
  declare_employee_age_panel,
  declare_employee_executive_level_panel,
  declare_employee_fol_panel,
  declare_employee_gender_panel,
  declare_services_intro_panel,
  declare_services_digital_status_panel,
  declare_subject_offering_services_panel,
  declare_services_channels_panel,
  declare_services_standards_panel,
  declare_results_intro_panel,
  declare_covid_key_concepts_panel,
  declare_covid_intro_panel,
  declare_covid_expenditures_panel,
  declare_covid_estimates_panel,

  // gov only panels
  declare_simplographic_panel,
  declare_gov_related_info_panel,
  declare_gov_drr_panel,
  declare_gov_dp_panel,
  declare_in_year_voted_breakdown_panel,
  declare_in_year_stat_breakdown_panel,
  declare_gocographic_panel,
  declare_personnel_spend_panel,
} from "src/panels/panel_declarations/index";

import { load_datasets } from "src/models/finances/dataset_rows";
import { Gov } from "src/models/subjects";

import { ensure_loaded } from "src/core/ensure_loaded";
import { services_feature_flag } from "src/core/injected_build_constants";

// Late warning panels need result counts + programFtes so they show correctly regardless of nav path.
export const get_gov_panels = () =>
  Promise.all([
    ensure_loaded({
      subject: Gov.instance,
      has_finance_data: true,
      requires_result_counts: true,
    }),
    load_datasets(["programFtes"]),
  ]).then(() => ({
    intro: [declare_simplographic_panel()],
    ...(Gov.instance.has_data("finance_data")
      ? {
          financial: [
            declare_financial_key_concepts_panel(),
            declare_late_actual_resources_panel(),
            declare_late_planned_resources_panel(),
            declare_late_planned_fte_panel(),
            declare_temp_untabled_warning_panel(),
            declare_special_warrants_warning_panel(),
            declare_welcome_mat_panel(),
            declare_auth_exp_planned_spending_panel(),
            declare_in_year_estimates_split_panel(),
            declare_in_year_voted_stat_split_panel(),
            declare_in_year_stat_breakdown_panel(),
            declare_in_year_voted_breakdown_panel(),
            declare_gocographic_panel(),
            declare_historical_g_and_c_panel(),
            declare_personnel_spend_panel(),
          ],
        }
      : {}),
    covid: [
      declare_covid_key_concepts_panel(),
      declare_covid_intro_panel(),
      declare_covid_estimates_panel(),
      declare_covid_expenditures_panel(),
    ],
    people: [
      declare_people_key_concepts_panel(),
      declare_employee_totals_panel(),
      declare_employee_prov_panel(),
      declare_employee_type_panel(),
      declare_employee_age_panel(),
      declare_employee_executive_level_panel(),
      declare_employee_fol_panel(),
      declare_employee_gender_panel(),
    ],
    services: services_feature_flag && [
      declare_services_intro_panel(),
      declare_subject_offering_services_panel(),
      declare_services_digital_status_panel(),
      declare_services_channels_panel(),
      declare_services_standards_panel(),
    ],
    results: [
      declare_results_key_concepts_panel(),
      declare_late_results_warning_panel(),
      declare_temp_untabled_warning_panel(),
      declare_results_intro_panel(),
      declare_gov_drr_panel(),
      declare_gov_dp_panel(),
    ],
    related: [declare_gov_related_info_panel()],
    all_data: [declare_links_to_rpb_panel()],
  }));
