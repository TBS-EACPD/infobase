import _ from "lodash";

import type { TopicKey } from "src/models/footnotes/footnotes";

import { create_text_maker } from "src/models/text";

import { services_feature_flag } from "src/core/injected_build_constants";

import { rpb_link } from "src/rpb/rpb_link";

import { LiteralKeyedRecordHelper } from "src/types/type_utils";
import type { PartialOn, NonEmpty } from "src/types/util_types.d";

import type { SourceKey } from "./Sources";
import { Sources } from "./Sources";

import text from "./Datasets.yaml";

const text_maker = create_text_maker(text);

type NonEmptySourceKeys = NonEmpty<SourceKey[]>;

type DatasetDef = {
  name: string;
  source_keys: NonEmpty<SourceKey[]>;
  topic_keys: TopicKey[];
  infobase_link: string;
  open_data_link?: string;
};

const common_source_and_topic_data_set_defs = <
  DatasetKey extends string | number | symbol
>(
  common_sources: SourceKey | NonEmptySourceKeys,
  common_topic_keys: TopicKey[],
  partial_defs: Record<
    DatasetKey,
    PartialOn<PartialOn<DatasetDef, "source_keys">, "topic_keys">
  >
) =>
  _.mapValues(
    partial_defs,
    (def): DatasetDef => ({
      ...def,
      topic_keys: _.uniq([...common_topic_keys, ...(def.topic_keys ?? [])]),
      // type inference on NonEmpty isn't ideal, but we can safely assert this as NonEmpty because common_sources is too
      source_keys: _.uniq([
        ...(typeof common_sources === "string"
          ? [common_sources]
          : common_sources),
        ...(def.source_keys ?? []),
      ]) as NonEmptySourceKeys,
    })
  );

const public_accounts = common_source_and_topic_data_set_defs(
  "public_accounts",
  ["EXP"],
  {
    org_standard_objects: {
      name: text_maker("org_standard_objects_dataset"),
      topic_keys: ["SOBJ"],
      infobase_link: rpb_link({
        table: "orgSobjs",
      }),
      open_data_link: text_maker("org_standard_objects_open_data_link"),
    },
    org_vote_stat: {
      name: text_maker("org_vote_stat_dataset"),
      topic_keys: ["AUTH", "VOTED", "STAT"],
      infobase_link: rpb_link({
        table: "orgVoteStatPa",
      }),
      open_data_link: text_maker("org_vote_stat_open_data_link"),
    },
    transfer_payments: {
      name: text_maker("transfer_payments_dataset"),
      topic_keys: ["AUTH", "VOTED", "STAT", "SOBJ10"],
      infobase_link: rpb_link({
        table: "orgTransferPayments",
      }),
      open_data_link: text_maker("transfer_payments_open_data_link"),
    },
    recipients: {
      name: text_maker("recipient_dataset"),
      infobase_link:
        "https://github.com/TBS-EACPD/infobase/blob/tp-recipients/data/transfer_payment_recipients.csv",
    },
  }
);

const central_financial_management_system =
  common_source_and_topic_data_set_defs(
    "central_financial_management_system",
    ["PROG", "PA", "EXP"],
    {
      program_standard_objects: {
        name: text_maker("program_standard_objects_dataset"),
        topic_keys: ["SOBJ", "GOCO"],
        infobase_link: rpb_link({
          table: "programSobjs",
        }),
      },
      program_vote_stat_objects: {
        name: text_maker("program_vote_stat_objects_dataset"),
        topic_keys: ["VOTED", "STAT"],
        infobase_link: rpb_link({
          table: "programVoteStat",
        }),
      },
    }
  );

const program_resources = common_source_and_topic_data_set_defs(
  ["departmental_results_reports", "departmental_plans"],
  // PA and PLANNED_EXP don't seem like they should apply to FTEs, but they were already in the programFtes table
  // TODO check actual footnote content, see if FTE footnotes were making use of PA or PLANNED_EXP for some reason
  ["PROG", "GOCO", "PA", "PLANNED_EXP"],
  {
    program_spending: {
      name: text_maker("program_spending_dataset"),
      source_keys: ["public_accounts"],
      topic_keys: ["EXP", "AUTH"],
      infobase_link: rpb_link({
        table: "programSpending",
      }),
      open_data_link: text_maker("program_spending_open_data_link"),
    },
    program_ftes: {
      name: text_maker("program_ftes_dataset"),
      topic_keys: ["FTE", "PLANNED_FTE"],
      infobase_link: rpb_link({
        table: "programFtes",
      }),
      open_data_link: text_maker("program_ftes_open_data_link"),
    },
  }
);

const people = common_source_and_topic_data_set_defs(
  "employee_pay_system",
  [],
  {
    age_group: {
      name: text_maker("age_group_dataset"),
      topic_keys: ["AGE", "SUPPRESSED_DATA"],
      infobase_link: rpb_link({}),
      open_data_link: text_maker("age_group_open_data_link"),
    },
    avg_age: {
      name: text_maker("avg_age_dataset"),
      topic_keys: ["AGE"],
      infobase_link: rpb_link({}),
      open_data_link: text_maker("avg_age_open_data_link"),
    },
    ex_level: {
      name: text_maker("ex_level_dataset"),
      topic_keys: ["EX_LVL"],
      infobase_link: rpb_link({}),
      open_data_link: text_maker("ex_level_open_data_link"),
    },
    employee_fol: {
      name: text_maker("employee_fol_dataset"),
      topic_keys: ["FOL", "SUPPRESSED_DATA"],
      infobase_link: rpb_link({}),
      open_data_link: text_maker("employee_fol_open_data_link"),
    },
    employee_gender: {
      name: text_maker("employee_gender_dataset"),
      topic_keys: ["GENDER", "SUPPRESSED_DATA"],
      infobase_link: rpb_link({}),
      open_data_link: text_maker("employee_gender_open_data_link"),
    },
    employee_region: {
      name: text_maker("employee_region_dataset"),
      topic_keys: ["GEO"],
      infobase_link: rpb_link({}),
      open_data_link: text_maker("employee_region_open_data_link"),
    },
    employee_type: {
      name: text_maker("employee_type_dataset"),
      infobase_link: rpb_link({}),
      open_data_link: text_maker("employee_type_open_data_link"),
    },
  }
);

const covid = common_source_and_topic_data_set_defs(
  "covid",
  ["COVID_MEASURE"],
  {
    covid_auth: {
      name: text_maker("covid_measure_spending_auth"),
      topic_keys: ["COVID_AUTH"],
      infobase_link:
        "#infographic/gov/gov/covid/.-.-(panel_key.-.-'covid_estimates_panel)",
    },
    covid_exp: {
      name: text_maker("covid_expenditures_estimated_exp"),
      topic_keys: ["COVID_EXP"],
      infobase_link:
        "#infographic/gov/gov/covid/.-.-(panel_key.-.-'covid_expenditures_panel)",
    },
    // TODO is covid measures also a "dataset"?
  }
);

const misc = LiteralKeyedRecordHelper<DatasetDef>()({
  igoc: {
    name: Sources.inventory_of_government_organizations.name,
    source_keys: ["inventory_of_government_organizations"],
    topic_keys: [],
    infobase_link: "#igoc",
  },
  // TODO is the program structure also a "dataset"?
  tabled_estimates: {
    name: text_maker("tabled_estimates_dataset"),
    source_keys: ["estimates"],
    topic_keys: ["AUTH", "VOTED", "STAT", "SPECIAL_WARRANTS"],
    infobase_link: rpb_link({
      table: "orgVoteStatEstimates",
    }),
  },
  actual_results: {
    name: text_maker("actual_results_dataset"),
    source_keys: ["departmental_results_reports"],
    topic_keys: ["RESULTS"],
    infobase_link: "#infographic/gov/gov/results/.-.-(panel_key.-.-'gov_drr)",
    open_data_link: text_maker("performance_results_open_data_link"),
  },
  planned_results: {
    name: text_maker("planned_results_dataset"),
    source_keys: ["departmental_plans"],
    topic_keys: ["RESULTS"],
    infobase_link: "#infographic/gov/gov/results/.-.-(panel_key.-.-'gov_dp)",
    open_data_link: text_maker("performance_results_open_data_link"),
  },
  ...(services_feature_flag && {
    service_inventory: {
      name: Sources.service_inventory.name,
      source_keys: ["service_inventory"],
      topic_keys: [],
      infobase_link:
        "#infographic/gov/gov/services/.-.-(panel_key.-.-'services_intro)",
    },
  }),
});

const all_data_set_defs = {
  ...public_accounts,
  ...central_financial_management_system,
  ...program_resources,
  ...people,
  ...covid,
  ...misc,
};

export type DatasetKey = keyof typeof all_data_set_defs;

type Dataset = DatasetDef & {
  key: DatasetKey;
  sources: typeof Sources[SourceKey][];
};
export const Datasets = _.mapValues(
  all_data_set_defs,
  (def: DatasetDef, key): Dataset => {
    const sources = _.map(def.source_keys, (source_key) => Sources[source_key]);

    const topic_keys = _.chain(sources)
      .map("topic_key")
      .concat(def.topic_keys)
      .compact()
      .uniq()
      .value();

    return {
      ...def,
      topic_keys,
      key: key as DatasetKey,
      sources,
    };
  }
);
