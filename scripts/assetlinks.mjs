// Publish the output at the HTTPS host root, not under /ai-invite-app/.
const fingerprints = process.argv.slice(2).map((value) => value.toUpperCase());
if (
  !fingerprints.length ||
  fingerprints.some((v) => !/^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(v))
) {
  throw new Error(
    "Pass the colon-separated SHA-256 fingerprint from Play App Signing.",
  );
}
console.log(
  JSON.stringify(
    [
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: "com.foreston.aiinvite",
          sha256_cert_fingerprints: fingerprints,
        },
      },
    ],
    null,
    2,
  ),
);
