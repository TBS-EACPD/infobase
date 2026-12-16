import _ from "lodash";

import orgSobjs from "./orgSobjs";
import orgTransferPayments from "./orgTransferPayments";
import orgVoteStatEstimates from "./orgVoteStatEstimates";
import orgVoteStatPa from "./orgVoteStatPa";
import programFtes from "./programFtes";
import programSobjs from "./programSobjs";
import programSpending from "./programSpending";
import programVoteStat from "./programVoteStat";
import { Table } from "./TableClass";

const dataset_defs = [
  orgVoteStatPa,
  orgSobjs,
  programSpending,
  orgTransferPayments,
  orgVoteStatEstimates,
  programFtes,
  programVoteStat,
  programSobjs,
];

_.each(dataset_defs, (dataset_def) => {
  if (!Table.store.has(dataset_def.id)) {
    Table.store.create_and_register(dataset_def);
  }
});

export const lookup_dataset = (id) => Table.store.lookup(id);

export const has_dataset = (id) => Table.store.has(id);

export const get_datasets = () =>
  _.reject(Table.store.get_all(), "reference_table");
