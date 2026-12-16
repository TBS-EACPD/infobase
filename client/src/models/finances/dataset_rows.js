import { gql } from "@apollo/client";
import _ from "lodash";

import { businessConstants } from "src/models/businessConstants";
import { estimates_docs } from "src/models/estimates";
import { Dept, Program } from "src/models/subjects";
import { trivial_text_maker } from "src/models/text";

import { lang } from "src/core/injected_build_constants";

import { get_unbatched_client } from "src/graphql_utils/graphql_utils";

import { has_dataset, lookup_dataset } from "src/tables/dataset_catalog";

const { sos, transfer_payments } = businessConstants;

const NUMERIC_COL_TYPES = [
  "percentage",
  "decimal",
  "decimal1",
  "decimal2",
  "percentage1",
  "percentage2",
  "big_int",
  "int",
  "dollar",
];

const PA_YEARS = [
  ["pa_last_year_5", "{{pa_last_year_5}}"],
  ["pa_last_year_4", "{{pa_last_year_4}}"],
  ["pa_last_year_3", "{{pa_last_year_3}}"],
  ["pa_last_year_2", "{{pa_last_year_2}}"],
  ["pa_last_year", "{{pa_last_year}}"],
];

const PA_YEARS_ENDING_AT_1 = [
  ["pa_last_year_5", "{{pa_last_year_5}}"],
  ["pa_last_year_4", "{{pa_last_year_4}}"],
  ["pa_last_year_3", "{{pa_last_year_3}}"],
  ["pa_last_year_2", "{{pa_last_year_2}}"],
  ["pa_last_year_1", "{{pa_last_year}}"],
];

const ESTIMATE_YEARS = [
  ["est_last_year_4", "{{est_last_year_4}}"],
  ["est_last_year_3", "{{est_last_year_3}}"],
  ["est_last_year_2", "{{est_last_year_2}}"],
  ["est_last_year", "{{est_last_year}}"],
  ["est_in_year", "{{est_in_year}}"],
];

const PLANNING_YEARS = [
  ["planning_year_1", "{{planning_year_1}}"],
  ["planning_year_2", "{{planning_year_2}}"],
  ["planning_year_3", "{{planning_year_3}}"],
];

const query_for = (name, selection) => gql`
  query ${name}($lang: String!) {
    root(lang: $lang) {
      gov {
        ${selection}
      }
    }
  }
`;

const DATASET_QUERIES = {
  orgVoteStatPa: {
    query_name: "DatasetOrgVoteStatPa",
    field: "org_vote_stat_pa",
    query: query_for(
      "DatasetOrgVoteStatPa",
      `org_vote_stat_pa {
        dept_code
        vote_num
        vs_type
        name
        pa_last_year_5_auth
        pa_last_year_4_auth
        pa_last_year_3_auth
        pa_last_year_2_auth
        pa_last_year_auth
        pa_last_year_5_exp
        pa_last_year_4_exp
        pa_last_year_3_exp
        pa_last_year_2_exp
        pa_last_year_exp
        pa_last_year_5_unlapsed
        pa_last_year_4_unlapsed
        pa_last_year_3_unlapsed
        pa_last_year_2_unlapsed
        pa_last_year_unlapsed
      }`
    ),
  },
  orgVoteStatEstimates: {
    query_name: "DatasetOrgVoteStatEstimates",
    field: "org_vote_stat_estimates",
    query: query_for(
      "DatasetOrgVoteStatEstimates",
      `org_vote_stat_estimates {
        dept_code
        vote_num
        vs_type
        name
        doc
        est_last_year_4
        est_last_year_3
        est_last_year_2
        est_last_year
        est_in_year
      }`
    ),
  },
  orgTransferPayments: {
    query_name: "DatasetOrgTransferPayments",
    field: "org_transfer_payments",
    query: query_for(
      "DatasetOrgTransferPayments",
      `org_transfer_payments {
        dept_code
        type
        name
        pa_last_year_5_auth
        pa_last_year_4_auth
        pa_last_year_3_auth
        pa_last_year_2_auth
        pa_last_year_1_auth
        pa_last_year_5_exp
        pa_last_year_4_exp
        pa_last_year_3_exp
        pa_last_year_2_exp
        pa_last_year_1_exp
      }`
    ),
  },
  orgSobjs: {
    query_name: "DatasetOrgSobjs",
    field: "org_sobjs",
    query: query_for(
      "DatasetOrgSobjs",
      `org_sobjs {
        dept_code
        so_num
        pa_last_year_5
        pa_last_year_4
        pa_last_year_3
        pa_last_year_2
        pa_last_year_1
      }`
    ),
  },
  programSpending: {
    query_name: "DatasetProgramSpending",
    field: "program_spending",
    query: query_for(
      "DatasetProgramSpending",
      `program_spending {
        program_id
        pa_last_year_5_exp
        pa_last_year_4_exp
        pa_last_year_3_exp
        pa_last_year_2_exp
        pa_last_year_exp
        pa_last_year_planned
        planning_year_1
        planning_year_2
        planning_year_3
      }`
    ),
  },
  programFtes: {
    query_name: "DatasetProgramFtes",
    field: "program_fte",
    query: query_for(
      "DatasetProgramFtes",
      `program_fte {
        program_id
        pa_last_year_5
        pa_last_year_4
        pa_last_year_3
        pa_last_year_2
        pa_last_year
        pa_last_year_planned
        planning_year_1
        planning_year_2
        planning_year_3
      }`
    ),
  },
  programSobjs: {
    query_name: "DatasetProgramSobjs",
    field: "program_sobjs",
    query: query_for(
      "DatasetProgramSobjs",
      `program_sobjs {
        program_id
        so_num
        pa_last_year_5
        pa_last_year_4
        pa_last_year_3
        pa_last_year_2
        pa_last_year
      }`
    ),
  },
  programVoteStat: {
    query_name: "DatasetProgramVoteStat",
    field: "program_vote_stat",
    query: query_for(
      "DatasetProgramVoteStat",
      `program_vote_stat {
        program_id
        vs_type
        pa_last_year_5
        pa_last_year_4
        pa_last_year_3
        pa_last_year_2
        pa_last_year
      }`
    ),
  },
};

const dept_id_for_code = (dept_code) => {
  if (dept_code === "ZGOC") {
    return "ZGOC";
  }
  return Dept.store.lookup(dept_code).id;
};

const program_for_id = (program_id) => Program.store.lookup(program_id);

const copy_year_values = (target, source, years, suffix = "") => {
  _.each(years, ([field, nick]) => {
    const source_key = suffix ? `${field}_${suffix}` : field;
    target[suffix ? `${nick}${suffix}` : nick] = source[source_key];
  });
};

const coerce_row = (dataset, row) => {
  _.forEach(row, (val, key) => {
    const col = dataset.col_from_nick(key);
    if (!col || !_.includes(NUMERIC_COL_TYPES, col.type)) {
      return;
    }
    if (_.includes([null, undefined, "", ".", "-"], val)) {
      row[key] = 0;
    } else if (!_.isNaN(parseFloat(val))) {
      row[key] = parseFloat(val);
    }
  });
  return row;
};

const map_org_vote_stat_pa = (source) => {
  const dept_code = source.dept_code;
  const row = {
    dept: dept_id_for_code(dept_code),
    votenum: source.vote_num,
    votestattype: source.vs_type,
    desc: source.name,
  };
  if (+source.vs_type !== 999 && dept_code !== "ZGOC") {
    row.desc = `${source.name} - ${source.vote_num}`;
  }
  _.each(["auth", "exp", "unlapsed"], (suffix) => {
    copy_year_values(row, source, PA_YEARS, suffix);
  });
  return row;
};

const map_org_vote_stat_estimates = (source) => {
  const vote_num = source.vote_num;
  const is_stat = _.isNaN(+vote_num);
  const row = {
    dept: dept_id_for_code(source.dept_code),
    votenum: is_stat ? "S" : vote_num,
    votestattype: is_stat ? 999 : source.vs_type,
    desc: is_stat ? source.name : `${source.name} - ${vote_num}`,
    est_doc_code: source.doc,
    est_doc: estimates_docs[source.doc][lang],
  };
  copy_year_values(
    row,
    source,
    _.map(ESTIMATE_YEARS, ([field, nick]) => [field, `${nick}_estimates`])
  );
  return row;
};

const map_org_transfer_payments = (source) => {
  const row = {
    dept: dept_id_for_code(source.dept_code),
    type_id: source.type,
    type: transfer_payments[source.type].text,
    tp: source.name,
  };
  _.each(["auth", "exp"], (suffix) => {
    copy_year_values(row, source, PA_YEARS_ENDING_AT_1, suffix);
  });
  return row;
};

const map_org_sobjs = (source) => {
  const row = {
    dept: dept_id_for_code(source.dept_code),
    so_num: source.so_num,
    so: sos[source.so_num].text,
  };
  copy_year_values(row, source, PA_YEARS_ENDING_AT_1);
  return row;
};

const program_key_fields = (program_id, { include_program_id }) => {
  const program = program_for_id(program_id);
  const row = {
    dept: program.dept.id,
    activity_code: program.activity_code,
    prgm: program.name,
  };
  if (include_program_id) {
    row.program_id = program.id;
  }
  return row;
};

const map_program_spending = (source) => {
  const row = program_key_fields(source.program_id, {
    include_program_id: true,
  });
  copy_year_values(row, source, PA_YEARS, "exp");
  row.pa_last_year_planned = source.pa_last_year_planned;
  copy_year_values(row, source, PLANNING_YEARS);
  return row;
};

const map_program_ftes = (source) => {
  const row = program_key_fields(source.program_id, {
    include_program_id: true,
  });
  copy_year_values(row, source, PA_YEARS);
  row.pa_last_year_planned = source.pa_last_year_planned;
  copy_year_values(row, source, PLANNING_YEARS);
  return row;
};

const map_program_sobjs = (source) => {
  const row = {
    ...program_key_fields(source.program_id, { include_program_id: false }),
    so_num: source.so_num,
    so: sos[parseInt(source.so_num, 10)].text,
  };
  copy_year_values(row, source, PA_YEARS);
  return row;
};

const map_program_vote_stat = (source) => {
  const row = program_key_fields(source.program_id, {
    include_program_id: false,
  });
  row.vote_stat = trivial_text_maker(
    source.vs_type === "V" ? "voted" : "stat"
  );
  copy_year_values(row, source, PA_YEARS);
  return row;
};

const ROW_MAPPERS = {
  orgVoteStatPa: map_org_vote_stat_pa,
  orgVoteStatEstimates: map_org_vote_stat_estimates,
  orgTransferPayments: map_org_transfer_payments,
  orgSobjs: map_org_sobjs,
  programSpending: map_program_spending,
  programFtes: map_program_ftes,
  programSobjs: map_program_sobjs,
  programVoteStat: map_program_vote_stat,
};

const inflight = new Map();

const fetch_rows = (dataset_id) => {
  const spec = DATASET_QUERIES[dataset_id];
  return get_unbatched_client()
    .query({
      query: spec.query,
      variables: { lang, _query_name: spec.query_name },
    })
    .then(({ data }) => _.compact(data?.root?.gov?.[spec.field] || []));
};

export const load_dataset = (id_or_legacy_id) => {
  const dataset = lookup_dataset(id_or_legacy_id);
  if (dataset.loaded) {
    return Promise.resolve(dataset);
  }
  if (inflight.has(dataset.id)) {
    return inflight.get(dataset.id);
  }

  const pending = fetch_rows(dataset.id)
    .then((sources) => {
      const rows = _.map(sources, (source) =>
        coerce_row(dataset, ROW_MAPPERS[dataset.id](source))
      );
      dataset.populate_with_row_objects(rows);
      return dataset;
    })
    .finally(() => {
      inflight.delete(dataset.id);
    });

  inflight.set(dataset.id, pending);
  return pending;
};

export const load_datasets = (ids) =>
  Promise.all(_.map(_.uniq(ids), (id) => load_dataset(id)));

// A department panel used to be hidden once its table had loaded and that
// department had no rows. Before the load, the check did not apply.
export const dept_has_loaded_rows = (dataset_id, dept_id) => {
  if (!has_dataset(dataset_id)) {
    return true;
  }
  const dataset = lookup_dataset(dataset_id);
  if (!dataset.loaded || !dataset.depts) {
    return true;
  }
  return !!dataset.depts[dept_id];
};
