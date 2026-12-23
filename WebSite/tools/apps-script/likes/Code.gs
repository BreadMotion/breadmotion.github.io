// In the existing likes project, rename its old doGet to handleLegacyLikes_.
// The existing handler continues to own the article counters and their storage.
function doGet(event) {
  const params = event && event.parameter;
  if (!params || params.action !== "get" || params.callback) return likesResponse_({ ok: false });
  return readOrUpdateLikes_(params.postId, "get");
}

function doPost(event) {
  try {
    const post = event && event.postData;
    if (!post || post.contents.length > 512) throw new Error();
    const data = JSON.parse(post.contents);
    if (data.action !== "like" && data.action !== "unlike") throw new Error();
    return readOrUpdateLikes_(data.postId, data.action);
  } catch {
    return likesResponse_({ ok: false });
  }
}

function readOrUpdateLikes_(postId, action) {
  try {
    if (typeof postId !== "string" || !/^blog_[0-9]{5}$/.test(postId)) throw new Error();
    // The fixed callback is only used to read the old handler's TextOutput on the server.
    const parameter = { postId, action, callback: "readCount" };
    const body = handleLegacyLikes_({ parameter }).getContent().trim();
    const wrapped = /^readCount\s*\(([\s\S]*)\)\s*;?$/.exec(body);
    const data = JSON.parse(wrapped ? wrapped[1] : body);
    const value = data.likes ?? data.result?.likes;
    const likes = Number(value);
    if (data.ok === false || !/^[0-9]+$/.test(String(value)) || !Number.isSafeInteger(likes)) throw new Error();
    return likesResponse_({ ok: true, likes });
  } catch {
    return likesResponse_({ ok: false });
  }
}

function likesResponse_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
