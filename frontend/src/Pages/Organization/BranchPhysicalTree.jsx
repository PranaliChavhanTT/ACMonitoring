import React, { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import "./BranchPhysicalTree.css";

const byName = (a, b) => String(a.name).localeCompare(String(b.name), undefined, { numeric: true });
const idOf = (value) => String(value?.id ?? value?.pk ?? value ?? "");

// { branchId: [nodes] } — Building → Floor → Room. Floors without a building sit under the branch.
const buildTrees = (buildings, floors, rooms) => {
    const toNode = (item, type) => ({ id: idOf(item), type, name: item.name, code: item.code, children: [] });
    const trees = {};
    const addToBranch = (branch, node) => (trees[idOf(branch)] ||= []).push(node);
    const buildingNodes = {};
    const floorNodes = {};

    [...buildings].sort(byName).forEach((item) => {
        const node = toNode(item, "Building");
        buildingNodes[node.id] = node;
        addToBranch(item.branch, node);
    });
    [...floors].sort(byName).forEach((item) => {
        const node = toNode(item, "Floor");
        floorNodes[node.id] = node;
        const parent = buildingNodes[idOf(item.building)];
        if (parent) parent.children.push(node);
        else addToBranch(item.branch, node);
    });
    [...rooms].sort(byName).forEach((item) => {
        floorNodes[idOf(item.floor)]?.children.push(toNode(item, "Room"));
    });
    return trees;
};

// `load` returns a list for a URL; change `reloadKey` to fetch again.
export const useBranchTrees = (apiBase, load, reloadKey, paused) => {
    const [trees, setTrees] = useState({});

    useEffect(() => {
        if (paused) return undefined;
        let cancelled = false;
        Promise.all(["buildings", "floors", "rooms"].map((path) => load(`${apiBase}/${path}/`)))
            .then(([buildings, floors, rooms]) => {
                if (!cancelled) setTrees(buildTrees(buildings, floors, rooms));
            })
            .catch((error) => console.error("Unable to load the physical hierarchy:", error));
        return () => {
            cancelled = true;
        };
    }, [reloadKey, paused]);

    return trees;
};

// The whole tree is shown at once; only the branch name opens and closes it.
export const PhysicalTree = ({ nodes }) => (
    <ul className="branch-tree">
        {nodes.map((node) => (
            <li key={node.id}>
                <div className="branch-tree-row">
                    <span className={`branch-tree-type ${node.type.toLowerCase()}`}>{node.type}</span>
                    <strong>{node.name}</strong>
                    {node.code && <small>{node.code}</small>}
                </div>
                {node.children.length > 0 && <PhysicalTree nodes={node.children} />}
            </li>
        ))}
    </ul>
);
