import { Link } from "react-router-dom";

export default function withModulePermission(ModulePage) {
  function PermissionCheckedPage(props) {
    const { user, module } = props;

    if (!module.roles.includes(user.role)) {
      return (
        <section>
          <h1 className="text-2xl font-semibold">Access denied</h1>

          <p className="mt-2 text-slate-600">
            You don’t have permission to open {module.label}.
          </p>

          <Link
            to="/dashboard"
            className="mt-4 inline-block text-indigo-700 underline"
          >
            Back to overview
          </Link>
        </section>
      );
    }

    return <ModulePage {...props} />;
  }

  return PermissionCheckedPage;
}
