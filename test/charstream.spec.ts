import { CharUtil } from '../src/charstream';
import { Primitives } from '../src/primitives';
import { assert, expect } from 'chai';
import 'mocha';

describe('CharStream', () => {
  it('should be instantiable with just a string and toString should produce the right output', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s);
    expect(cs.toString()).to.equal(s);
  });

  it('should produce a new CharUtil.CharStream when seeking', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s);
    const cs2 = cs.seek(5);
    expect(cs2.toString()).to.equal('world');
  });

  it('should produce a new CharUtil.CharStream when seeking twice', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s);
    const cs2 = cs.seek(5);
    const cs3 = cs2.seek(2);
    expect(cs3.toString()).to.equal('rld');
  });

  it('should always store a reference to (not a copy of) the original string', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s);
    const cs2 = cs.seek(5);
    assert(cs.input === cs2.input);
  });

  it('should return EOF when the end of the input is reached', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s);
    const cs2 = cs.seek(10);
    expect(cs2.isEOF()).to.equal(true);
  });

  it('should not be possible to seek too far', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s);
    const cs2 = cs.seek(100);
    expect(cs2.isEOF()).to.equal(true);
    expect(cs2.startpos).to.equal(s.length);
  });

  it('should be possible to obtain the head of a non-empty string', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s);
    const cs2 = cs.head();
    expect(cs2.toString()).to.equal('h');
  });

  it('should not be possible to obtain the head of an empty string', () => {
    const s = '';
    const cs = new CharUtil.CharStream(s);
    expect(function () {
      cs.head();
    }).to.throw();
  });

  it('should be possible to obtain the tail of a non-empty string', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s);
    const cs2 = cs.tail();
    expect(cs2.toString()).to.equal('elloworld');
  });

  it('should not be possible to obtain the tail of an empty string', () => {
    const s = '';
    const cs = new CharUtil.CharStream(s);
    expect(function () {
      cs.tail();
    }).to.throw();
  });

  it('at the EOF should also be empty', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s);
    const cs2 = cs.seek(10);
    expect(cs2.isEmpty()).to.equal(true);
  });

  it('should be empty when an empty slice is taken', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s, 5, 5);
    expect(cs.isEmpty()).to.equal(true);
  });

  it('should have a length method that works the same as string length', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s);
    expect(cs.length()).to.equal(s.length);
  });

  it('should have length zero for the empty slice', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s, 5, 5);
    expect(cs.length()).to.equal(0);
  });

  it('should return the same substring as string.substring', () => {
    const s = 'helloworld';
    const cs = new CharUtil.CharStream(s);
    const e = s.substring(2, s.length);
    const e2 = cs.substring(2, cs.length());
    expect(e2.toString()).to.equal(e);
  });

  it('should concatenate properly', () => {
    const a = 'hello';
    const b = 'world';
    const a_cs = new CharUtil.CharStream(a);
    const b_cs = new CharUtil.CharStream(b);
    expect(a_cs.concat(b_cs).toString()).to.equal(a + b);
  });

  describe('EOF management', () => {
    const z = (input: string, hasEOF?: boolean) => new CharUtil.CharStream(input, 0, input.length, hasEOF);

    describe('peek', () => {
      describe('starting with eof', () => {
        it('should retain eof when peeking past the end of input', () => {
          const result = z('peeking').peek(100);
          expect(result.hasEOF).to.equal(true);
        });

        it('should retain eof when peeking at the end of input', () => {
          const result = z('peeking').peek(7);
          expect(result.hasEOF).to.equal(true);
        });

        it('should not retain eof when peeking before the end of input', () => {
          const result = z('peeking').peek(3);
          expect(result.hasEOF).to.equal(false);
        });
      });

      describe('starting without eof', () => {
        it('should not have eof when peeking past the end of input', () => {
          const result = z('peeking', false).peek(100);
          expect(result.hasEOF).to.equal(false);
        });

        it('should not have eof when peeking at the end of input', () => {
          const result = z('peeking', false).peek(7);
          expect(result.hasEOF).to.equal(false);
        });

        it('should not have eof when peeking before the end of input', () => {
          const result = z('peeking', false).peek(3);
          expect(result.hasEOF).to.equal(false);
        });
      });
    });

    describe('seekWhile', () => {
      describe('starting with eof', () => {
        it('should retain eof with no matches', () => {
          const result = z('seekWhile').seekWhile(() => false);
          expect(result.hasEOF).to.equal(true);
        });

        it('should retain eof with all matches', () => {
          const result = z('seekWhile').seekWhile(() => true);
          expect(result.hasEOF).to.equal(true);
        });

        it('should retain eof with partial matches', () => {
          const result = z('seekWhile').seekWhile(c => c === 's' || c === 'e');
          expect(result.hasEOF).to.equal(true);
        });
      });

      describe('starting without eof', () => {
        it('should not have with no matches', () => {
          const result = z('seekWhile', false).seekWhile(() => false);
          expect(result.hasEOF).to.equal(false);
        });

        it('should not have eof with all matches', () => {
          const result = z('seekWhile', false).seekWhile(() => true);
          expect(result.hasEOF).to.equal(false);
        });

        it('should not have eof with partial matches', () => {
          const result = z('seekWhile', false).seekWhile(c => c === 's' || c === 'e');
          expect(result.hasEOF).to.equal(false);
        });
      });
    });

    describe('seekWhileCharCode', () => {
      describe('starting with eof', () => {
        it('should head:not retain, tail:retain with no matches', () => {
          const [head, tail] = z('seekWhileCharCode').seekWhileCharCode(() => false);
          expect(head.hasEOF).to.equal(false);
          expect(tail.hasEOF).to.equal(true);
        });

        it('should head:retain, tail:retain with no matches', () => {
          const [head, tail] = z('seekWhileCharCode').seekWhileCharCode(() => true);
          expect(head.hasEOF).to.equal(true);
          expect(tail.hasEOF).to.equal(true);
        });

        it('should head:not retain, tail:retain with no matches', () => {
          const sCode = 115;
          const eCode = 101;
          const [head, tail] = z('seekWhileCharCode').seekWhileCharCode(c => c === sCode || c === eCode);
          expect(head.hasEOF).to.equal(false);
          expect(tail.hasEOF).to.equal(true);
        });
      });

      describe('starting without eof', () => {
        it('should head:no eof, tail:no eof with no matches', () => {
          const [head, tail] = z('seekWhileCharCode', false).seekWhileCharCode(() => false);
          expect(head.hasEOF).to.equal(false);
          expect(tail.hasEOF).to.equal(false);
        });

        it('should head:no eof, tail:no eof with all matches', () => {
          const [head, tail] = z('seekWhileCharCode', false).seekWhileCharCode(() => true);
          expect(head.hasEOF).to.equal(false);
          expect(tail.hasEOF).to.equal(false);
        });

        it('should head:no eof, tail:no eof with partial matches', () => {
          const sCode = 115;
          const eCode = 101;
          const [head, tail] = z('seekWhileCharCode', false).seekWhileCharCode(c => c === sCode || c === eCode);
          expect(head.hasEOF).to.equal(false);
          expect(tail.hasEOF).to.equal(false);
        });
      });
    });

    describe('seek', () => {
      describe('starting with eof', () => {
        it('should retain eof when seeking past the end of input', () => {
          const result = z('seeking').seek(100);
          expect(result.hasEOF).to.equal(true);
        });

        it('should retain eof when seeking at the end of input', () => {
          const result = z('seeking').seek(7);
          expect(result.hasEOF).to.equal(true);
        });

        it('should retain eof when seeking before the end of input', () => {
          const result = z('seeking').seek(1);
          expect(result.hasEOF).to.equal(true);
        });
      });

      describe('starting without eof', () => {
        it('should not have eof when seeking past the end of input', () => {
          const result = z('seeking', false).seek(100);
          expect(result.hasEOF).to.equal(false);
        });

        it('should not have eof when seeking at the end of input', () => {
          const result = z('seeking', false).seek(7);
          expect(result.hasEOF).to.equal(false);
        });

        it('should not have eof when seeking before the end of input', () => {
          const result = z('seeking', false).seek(1);
          expect(result.hasEOF).to.equal(false);
        });
      });
    });

    describe('head', () => {
      describe('starting with eof', () => {
        it('should retain eof when at the end of input', () => {
          const result = z('head').seek(3).head();
          expect(result.hasEOF).to.equal(true);
        });

        it('should not retain eof when not at the end of input', () => {
          const result = z('head').head();
          expect(result.hasEOF).to.equal(false);
        });
      });

      describe('starting without eof', () => {
        it('should not have eof when at the end of input', () => {
          const result = z('head', false).seek(3).head();
          expect(result.hasEOF).to.equal(false);
        });

        it('should not have eof when not at the end of input', () => {
          const result = z('head', false).head();
          expect(result.hasEOF).to.equal(false);
        });
      });
    });

    describe('tail', () => {
      describe('starting with eof', () => {
        it('should retain eof when at the end of input', () => {
          const result = z('tail').seek(3).tail();
          expect(result.hasEOF).to.equal(true);
        });

        it('should retain eof when not at the end of input', () => {
          const result = z('tail').tail();
          expect(result.hasEOF).to.equal(true);
        });
      });

      describe('starting without eof', () => {
        it('should not have eof when at the end of input', () => {
          const result = z('tail', false).seek(3).tail();
          expect(result.hasEOF).to.equal(false);
        });

        it('should not have eof when not at the end of input', () => {
          const result = z('tail', false).tail();
          expect(result.hasEOF).to.equal(false);
        });
      });
    });

    describe('substring', () => {
      describe('starting with eof', () => {
        it('should retain eof when substring past the end of input', () => {
          const result = z('a-long-string-for-substring').substring(0, 1000);
          expect(result.hasEOF).to.equal(true);
        });

        it('should retain eof when substring to the end of input', () => {
          const result = z('a-long-string-for-substring').substring(0, 27);
          expect(result.hasEOF).to.equal(true);
        });

        it('should not retain eof when substring before the end of input', () => {
          const result = z('a-long-string-for-substring').substring(0, 12);
          expect(result.hasEOF).to.equal(false);
        });
      });

      describe('starting without eof', () => {
        it('should not have eof when substring past the end of input', () => {
          const result = z('a-long-string-for-substring', false).substring(0, 1000);
          expect(result.hasEOF).to.equal(false);
        });

        it('should not have eof when substring to the end of input', () => {
          const result = z('a-long-string-for-substring', false).substring(0, 27);
          expect(result.hasEOF).to.equal(false);
        });

        it('should not have eof when substring before the end of input', () => {
          const result = z('a-long-string-for-substring', false).substring(0, 12);
          expect(result.hasEOF).to.equal(false);
        });
      });
    });

    describe('concat', () => {
      describe('starting with eof', () => {
        it('should retain eof when arg is at eof', () => {
          const base = z('concat-base');
          const other = z('concat');

          const result = base.concat(other);
          expect(result.hasEOF).to.equal(true);
        });

        it('should not retain eof when arg is not at eof', () => {
          const base = z('concat-base');
          const other = z('concat').peek(1);

          const result = base.concat(other);
          expect(result.hasEOF).to.equal(false);
        });
      });

      describe('starting without eof', () => {
        it('should retain eof when arg is at eof', () => {
          const base = z('concat-base', false);
          const other = z('concat');

          const result = base.concat(other);
          expect(result.hasEOF).to.equal(true);
        });

        it('should not retain eof when arg is not at eof', () => {
          const base = z('concat-base', false);
          const other = z('concat').peek(1);

          const result = base.concat(other);
          expect(result.hasEOF).to.equal(false);
        });
      });
    });

    describe('static-concat', () => {
      it('should retain eof when no args are passed', () => {
        const result = CharUtil.CharStream.concat([]);
        expect(result.hasEOF).to.equal(true);
      });

      it('should be retain eof if the only item is eof', () => {
        const a = z('static-concat-1');
        const result = CharUtil.CharStream.concat([a]);
        expect(result.hasEOF).to.equal(true);
      });

      it('should retain eof if the last item is eof', () => {
        const a = z('static-concat-1', false);
        const b = z('static-concat-2');
        const result = CharUtil.CharStream.concat([a, b]);
        expect(result.hasEOF).to.equal(true);
      });

      it('should retain eof if all items are eof', () => {
        const a = z('static-concat-1');
        const b = z('static-concat-2');
        const c = z('static-concat-3');
        const result = CharUtil.CharStream.concat([a, b, c]);
        expect(result.hasEOF).to.equal(true);
      });

      it('should not retain eof if the last item is not eof', () => {
        const a = z('static-concat-1');
        const b = z('static-concat-2');
        const c = z('static-concat-3', false);
        const result = CharUtil.CharStream.concat([a, b, c]);
        expect(result.hasEOF).to.equal(false);
      });
    });
  });
});
