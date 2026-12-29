const gulp = require('gulp');
const fs = require('fs');
const path = require('path');
const concat = require('gulp-concat');
const minify = require('gulp-minify');
const cleanCss = require('gulp-clean-css');
const browserify = require('browserify');
const source = require('vinyl-source-stream');
const buffer = require('vinyl-buffer');

function buildJS() {
    return browserify(['src/index.js'])
        .bundle()
        .pipe(source('src/index.js'))
        .pipe(buffer())
        .pipe(concat('editorjs-latex.bundle.js'))
        .pipe(minify())
        .pipe(gulp.dest('./dist'));
};

function buildCss() {
    return gulp.src(['src/style.css'])
        .pipe(concat('editorjs-latex.bundle.css'))
        .pipe(cleanCss())
        .pipe(gulp.dest('./dist'));
};

function embedStyles(done) {
    const katexDir = path.dirname(require.resolve('katex'));
    const css = fs.readFileSync(path.join(katexDir, 'katex.min.css'), 'utf8');
    // A style element has no asset directory. Embed the original WOFF2 files
    // instead of resolving KaTeX's relative URLs against the host page.
    const katexCss = css.replace(/src:url\(["']?(fonts\/[\w-]+\.woff2)["']?\)[^;}]+/g, (_, file) => {
        const font = fs.readFileSync(path.join(katexDir, file), 'base64');
        return 'src:url(data:font/woff2;base64,' + font + ') format("woff2")';
    });
    if (katexCss === css || /url\((?!data:)/.test(katexCss)) {
        throw new Error('Could not embed all KaTeX fonts');
    }

    const notices = fs.readFileSync('THIRD_PARTY_NOTICES.txt', 'utf8');
    const toolCss = fs.readFileSync('dist/editorjs-latex.bundle.css', 'utf8');
    const styles = '/*!\n' + notices + '*/\n' + katexCss + '\n' + toolCss;
    fs.writeFileSync('dist/editorjs-latex.styles.json', JSON.stringify(styles));
    done();
}

gulp.task('default', gulp.series(buildCss, embedStyles, buildJS));
