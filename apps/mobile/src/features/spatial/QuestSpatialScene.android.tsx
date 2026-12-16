import { SpatialSceneProvider } from "@metavr/layout-compat";
import { SpatialWindow, createWindowScene } from "@metavr/layout-window-compat";
import { useGT } from "gt-react-native";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";

import { RenderErrorBoundary } from "../../components/RenderErrorBoundary";
import { AppText } from "../../components/ui/AppText";
import { useControlTheme } from "../../components/ui/useControlTheme";
import { scopedThreadKey } from "../../lib/scopedEntities";
import { useProject, useThreadShell, useVisibleThreadShells } from "../../state/entities";
import { useEnvironmentQuery } from "../../state/query";
import { vcsEnvironment } from "../../state/vcs";
import { parseActiveThreadPath } from "../keyboard/hardwareKeyboardCommands";
import { useSelectWorkspaceDetail } from "../layout/workspace/useSelectWorkspaceDetail";
import { companionSize, WINDOW_GAP } from "./questSpatialLayout";

const scene = createWindowScene({ fallback: "drop" });

function Threads() {
  const gt = useGT();
  const select = useSelectWorkspaceDetail();
  const threads = useVisibleThreadShells()
    .filter((thread) => thread.archivedAt === null)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 12);
  return (
    <View className="flex-1 bg-screen p-4">
      <AppText className="mb-3 font-t3-semibold text-lg">{gt`Threads`}</AppText>
      <ScrollView>
        {threads.length === 0 && <AppText>{gt`No threads yet`}</AppText>}
        {threads.map((thread) => (
          <Pressable
            key={scopedThreadKey(thread.environmentId, thread.id)}
            accessibilityRole="button"
            className="min-h-12 justify-center border-b border-border-subtle py-2 active:bg-subtle"
            onPress={() =>
              select({
                name: "Thread",
                params: { environmentId: thread.environmentId, threadId: thread.id },
              })
            }
          >
            <AppText numberOfLines={2}>{thread.title || gt`Untitled thread`}</AppText>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function Changes({ pathname }: { pathname: string }) {
  const gt = useGT();
  const thread = useThreadShell(parseActiveThreadPath(pathname));
  const project = useProject(thread);
  const cwd = thread?.worktreePath ?? project?.workspaceRoot;
  const status = useEnvironmentQuery(
    thread && cwd
      ? vcsEnvironment.status({
          environmentId: thread.environmentId,
          input: { cwd, includeRemote: false, omitWorkingTreeFiles: false },
        })
      : null,
  );
  const files = status.data?.workingTree.files;
  return (
    <View className="flex-1 bg-screen p-4">
      <AppText className="mb-3 font-t3-semibold text-lg">{gt`Changes`}</AppText>
      <ScrollView>
        {!thread || !cwd ? (
          <AppText>{gt`Select a thread`}</AppText>
        ) : status.error ? (
          <AppText>{status.error}</AppText>
        ) : !status.data ? (
          <AppText>{gt`Loading changes`}</AppText>
        ) : !status.data.isRepo ? (
          <AppText>{gt`Not a Git repository`}</AppText>
        ) : !files?.length ? (
          <AppText>{gt`No changes`}</AppText>
        ) : (
          files.map((file) => (
            <View key={file.path} className="border-b border-border-subtle py-2">
              <AppText numberOfLines={2} ellipsizeMode="head">
                {file.path}
              </AppText>
              <AppText className="font-mono text-xs text-foreground-muted">
                +{file.insertions} −{file.deletions}
              </AppText>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

export function QuestSpatialScene({ pathname }: { pathname: string }) {
  const size = companionSize(useWindowDimensions());
  const { colors } = useControlTheme();
  if (!size) return null;
  const window = { ...size, windowBackgroundColor: colors["--color-screen"] };
  return (
    <RenderErrorBoundary renderFallback={() => null}>
      <SpatialSceneProvider initializer={scene}>
        <SpatialWindow
          {...window}
          label="threads"
          anchor="left"
          offset={{ planeUnit: "point", x: WINDOW_GAP }}
        >
          <Threads />
        </SpatialWindow>
        <SpatialWindow
          {...window}
          label="changes"
          anchor="right"
          offset={{ planeUnit: "point", x: -WINDOW_GAP }}
        >
          <Changes pathname={pathname} />
        </SpatialWindow>
      </SpatialSceneProvider>
    </RenderErrorBoundary>
  );
}
