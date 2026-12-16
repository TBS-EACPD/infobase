import _ from "lodash";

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

  // shared dept, crso, program
  declare_profile_panel,
  declare_explore_results_panel,
  declare_results_table_panel,
  declare_tags_of_interest_panel,
  declare_planned_actual_comparison_panel,
  declare_drr_summary_panel,

  // shared gov, dept, program
  declare_services_digital_status_panel,
  declare_services_channels_panel,
  declare_services_standards_panel,

  // shared dept, program
  declare_spend_rev_split_panel,
  declare_provided_services_list_panel,
  declare_application_channels_by_services_panel,

  // shared gov, dept
  declare_links_to_rpb_panel,
  declare_in_year_voted_stat_split_panel,
  declare_in_year_estimates_split_panel,
  declare_historical_g_and_c_panel,
  declare_auth_exp_planned_spending_panel,
  declare_services_intro_panel,
  declare_subject_offering_services_panel,
  declare_people_key_concepts_panel,
  declare_employee_totals_panel,
  declare_employee_prov_panel,
  declare_employee_type_panel,
  declare_employee_age_panel,
  declare_employee_executive_level_panel,
  declare_employee_fol_panel,
  declare_employee_gender_panel,
  declare_results_intro_panel,
  declare_covid_key_concepts_panel,
  declare_covid_intro_panel,
  declare_covid_expenditures_panel,
  declare_covid_estimates_panel,

  // dept only panels
  declare_portfolio_structure_intro_panel,
  declare_portfolio_structure_related_panel,
  declare_estimates_in_perspective_panel,
  declare_spend_by_so_hist_panel,
  declare_last_year_g_and_c_perspective_panel,
  declare_internal_services_panel,
  declare_employee_last_year_totals_panel,
  declare_detailed_program_spending_split_panel,
  declare_services_missing_program_ids_panel,
} from "src/panels/panel_declarations/index";

import { load_datasets } from "src/models/finances/dataset_rows";

import { ensure_loaded } from "src/core/ensure_loaded";
import { services_feature_flag } from "src/core/injected_build_constants";

// To be safe, ensure all used has_<data> checks are loaded.
// Late warning panels need result counts + programFtes so they show correctly regardless of nav path.
export const get_dept_panels = (subject) =>
  Promise.all([
    ensure_loaded({
      subject: subject,
      has_results: true,
      has_covid_data: true,
      has_services: services_feature_flag,
      has_people_data: true,
      has_finance_data: true,
      requires_result_counts: true,
    }),
    load_datasets(["programFtes"]),
  ]).then(() => ({
    intro: [declare_profile_panel(), declare_portfolio_structure_intro_panel()],
    ...(subject.has_data("finance_data")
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
            declare_estimates_in_perspective_panel(),
            declare_spend_by_so_hist_panel(),
            declare_last_year_g_and_c_perspective_panel(),
            declare_historical_g_and_c_panel(),
            declare_spend_rev_split_panel(),
            declare_detailed_program_spending_split_panel(),
            declare_internal_services_panel(),
            declare_planned_actual_comparison_panel(),
          ],
        }
      : {}),
    covid: subject.has_data("covid") && [
      declare_covid_key_concepts_panel(),
      declare_covid_intro_panel(),
      declare_covid_estimates_panel(),
      declare_covid_expenditures_panel(),
    ],
    people: subject.has_data("people_data") && [
      declare_people_key_concepts_panel(),
      declare_employee_last_year_totals_panel(),
      declare_employee_totals_panel(),
      declare_employee_prov_panel(),
      declare_employee_type_panel(),
      declare_employee_age_panel(),
      declare_employee_executive_level_panel(),
      declare_employee_fol_panel(),
      declare_employee_gender_panel(),
    ],
    services: services_feature_flag &&
      subject.has_data("services") && [
        declare_services_missing_program_ids_panel(),
        declare_services_intro_panel(),
        declare_subject_offering_services_panel(),
        declare_provided_services_list_panel(),
        declare_services_digital_status_panel(),
        declare_services_channels_panel(),
        declare_application_channels_by_services_panel(),
        declare_services_standards_panel(),
      ],
    results: subject.has_data("results") && [
      declare_results_key_concepts_panel(),
      declare_late_results_warning_panel(),
      declare_temp_untabled_warning_panel(),
      declare_results_intro_panel(),
      declare_drr_summary_panel(),
      declare_results_table_panel(),
      declare_explore_results_panel(),
    ],
    related: !_.isEmpty(subject.programs) && [
      declare_portfolio_structure_related_panel(),
      declare_tags_of_interest_panel(),
    ],
    all_data: subject.has_table_data && [declare_links_to_rpb_panel()],
  }));
