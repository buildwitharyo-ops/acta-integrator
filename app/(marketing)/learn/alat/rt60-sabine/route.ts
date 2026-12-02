// Preserve the original method across the permanent redirect.
export {
  redirectRetiredTool as GET,
  redirectRetiredTool as HEAD,
  redirectRetiredTool as POST,
  redirectRetiredTool as PUT,
  redirectRetiredTool as PATCH,
  redirectRetiredTool as DELETE,
  redirectRetiredTool as OPTIONS,
} from "@/lib/plan/redirect";
