const Parser = require('rss-parser');
const parser = new Parser();

const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID;

exports.getYoutubeFeed = async (req, res) => {
  try {
    const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
    const feed = await parser.parseURL(feedUrl);

    const videos = feed.items.map((item, index) => {
      const videoId = item.link.split('v=')[1] || item.link.split('/').pop();
      const isShorts = item.title.toLowerCase().includes("short");
      const label = isShorts ? "SHORTS" : "VIDEO";

      return {
        videoId,
        title: item.title,
        publishedAt: item.pubDate,
        thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
        label,
      };
    });

    res.json(videos);
  } catch (error) {
    console.error('Error fetching feed:', error);
    res.status(500).json({ error: 'Failed to fetch YouTube feed' });
  }
};
