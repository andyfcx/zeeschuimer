zeeschuimer.register_module(
    'Facebook (comments)',
    'facebook.com',
    function (response, source_platform_url, source_url) {
        // Keys that only carry rendering instructions or tracking data
        const keys_to_drop = new Set([
            'comment_action_links',
            'body_renderer',
            'preferred_body',
            'comet_comment_author_name_and_badges_renderer',
            'comment_menu_tooltip',
            'should_show_comment_menu',
            'comment_composer_placeholder',
            'comments_disabled_notice_renderer',
            'actor_provider',
            'viewer_actor',
            'plugins',
            'expansion_info',
            'parent_object_ent',
            'replies_connection',
            'profile_picture_depth_0',
            'profile_picture_depth_0_increased',
            'profile_picture_depth_1'
        ]);

        function should_drop(key) {
            return keys_to_drop.has(key) || key.startsWith('__') || key.startsWith('if_viewer_') || key.startsWith('viewer_');
        }

        function clean(target) {
            if (Array.isArray(target)) {
                return target.map(clean).filter(item => item !== null && item !== undefined);
            }
            if (target && typeof target === 'object') {
                const result = {};
                for (const key of Object.keys(target)) {
                    if (should_drop(key)) {
                        continue;
                    }
                    const value = clean(target[key]);
                    if (value === null || value === undefined) {
                        continue;
                    }
                    if (Array.isArray(value) && value.length === 0) {
                        continue;
                    }
                    if (typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0) {
                        continue;
                    }
                    result[key] = value;
                }
                return result;
            }
            return target;
        }

        let domain = source_platform_url.split('/')[2].toLowerCase().replace(/^www\./, '');

        if (!['facebook.com'].includes(domain) || !source_url.endsWith('api/graphql/')) {
            return [];
        }

        // responses are either one JSON document or several, one per line
        let datas = [];
        try {
            datas.push(JSON.parse(response));
        } catch (e) {
            if (response.substring(0, 1) === '{') {
                for (const line of response.split('\n')) {
                    try {
                        datas.push(JSON.parse(line));
                    } catch (e) {
                        // ignore lines that are not JSON
                    }
                }
            }
        }

        // Comments, replies and replies to replies all appear as 'Comment'
        // nodes. Nodes of the same type without a body are only references
        // (e.g. a parent pointer), so they are skipped.
        const comments = [];
        const seen = new Set();
        const traverse = function (obj) {
            if (!obj || typeof obj !== 'object') {
                return;
            }
            if (!Array.isArray(obj) && obj['__typename'] === 'Comment' && obj['id'] && obj['body'] && !seen.has(obj['id'])) {
                seen.add(obj['id']);
                comments.push(clean(obj));
            }
            for (const property in obj) {
                if (obj.hasOwnProperty(property) && typeof obj[property] === 'object') {
                    traverse(obj[property]);
                }
            }
        };

        for (const data of datas) {
            traverse(data);
        }

        // 'comment:<post id>_<comment id>' is more useful than the base64 form
        for (const comment of comments) {
            try {
                comment['id'] = atob(comment['id']);
            } catch (e) {
                // keep the original id
            }
            if (comment['comment_direct_parent'] && comment['comment_direct_parent']['id']) {
                try {
                    comment['comment_direct_parent']['id'] = atob(comment['comment_direct_parent']['id']);
                } catch (e) {
                    // keep the original id
                }
            }
        }

        return comments;
    },
    'facebook-comments'
);
